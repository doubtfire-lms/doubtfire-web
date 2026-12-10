import {Location} from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';
import {MatSelectChange} from '@angular/material/select';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {ModuleTaskPlacement} from 'src/app/api/models/project';
import {Task} from 'src/app/api/models/task';
import {TaskStatusEnum, TaskStatusUiData} from 'src/app/api/models/task-status';
import {UnitRole} from 'src/app/api/models/unit-role';
import {TaskService} from 'src/app/api/services/task.service';
import {UserService} from 'src/app/api/services/user.service';
import {ExtensionModalService} from 'src/app/common/modals/extension-modal/extension-modal.service';
import {QrModalService} from 'src/app/common/modals/qr-modal/qr-modal.service';
import {SubmissionAccessModalService} from 'src/app/common/modals/submission-access-modal/submission-access-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {ExistingSubmissionChoiceModalService} from 'src/app/tasks/modals/existing-submission-choice-modal/existing-submission-choice-modal.service';
import {FeedbackAppealModalService} from 'src/app/tasks/modals/feedback-appeal-modal/feedback-appeal-modal.service';
import {SubmissionTypeModalService} from 'src/app/tasks/modals/submission-type-modal/submission-type-modal.service';

@Component({
  selector: 'f-task-status-card',
  templateUrl: './task-status-card.component.html',
  styleUrls: ['./task-status-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskStatusCardComponent implements OnChanges, AfterViewInit, OnDestroy {
  triggers: TaskStatusUiData[];
  textCss: string;
  private taskStatusSub: Subscription;

  constructor(
    private extensions: ExtensionModalService,
    private taskService: TaskService,
    private qrModalService: QrModalService,
    private doubtfireConstants: DoubtfireConstants,
    private submissionTypeModalService: SubmissionTypeModalService,
    private userService: UserService,
    private feedbackAppealService: FeedbackAppealModalService,
    private existingSubmissionChoiceModal: ExistingSubmissionChoiceModalService,
    private submissionAccess: SubmissionAccessModalService,
    private alerts: AlertService,
    private router: Router,
    private location: Location,
  ) {
    this.taskStatusSub = this.taskService.taskStatusUpdated$.subscribe((task) => {
      if (this.isCurrentTask(task)) {
        this.reapplyTriggers();
      }
    });
  }

  @Input() task: Task;
  taskStatusColor: string;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.task) {
      this.task = changes.task.currentValue;
      this.reapplyTriggers();
      this.taskStatusColor = this.taskService.statusColors.get(this.task.statusClass());
      this.textCss = `::ng-deep f-task-status-card .mat-mdc-text-field-wrapper.mdc-text-field {
        background-color: #${this.taskStatusColor} !important;
      }`;
    }
  }

  ngAfterViewInit(): void {
    document.getElementsByTagName('style')[0].append(this.textCss);
  }

  ngOnDestroy(): void {
    this.taskStatusSub?.unsubscribe();
  }

  private isCurrentTask(task: Task): boolean {
    return (
      task &&
      this.task &&
      task.project?.id === this.task.project?.id &&
      task.definition?.id === this.task.definition?.id
    );
  }

  reapplyTriggers(): void {
    if (this.isTutor) {
      this.triggers = this.taskService.statusKeys.map((k) => this.taskService.statusData(k));
    } else {
      const studentTriggers = (this.taskService.switchableStates.student as TaskStatusEnum[]).map(
        (k) => this.taskService.statusData(k),
      );
      this.triggers = this.task
        .filterFutureStates(studentTriggers)
        .filter((trigger) => this.canSelectStatus(trigger.status));
      // Ensure the current task's status is in the list
      if (!this.triggers.find((t) => t.status === this.task.status)) {
        this.triggers.push(this.taskService.statusData(this.task.status));
      }
    }
  }

  public get isModuleDashboard(): boolean {
    return this.task?.unit?.learningModule ?? false;
  }

  public get teachingPlacements(): ModuleTaskPlacement[] {
    return this.task?.project?.moduleTaskPlacements?.[this.task.definition.id] ?? [];
  }

  public teachingTaskUrl(placement: ModuleTaskPlacement): string {
    const route = this.router.createUrlTree([
      '/projects',
      placement.project_id,
      'dashboard',
      placement.task_abbreviation,
    ]);
    return this.location.prepareExternalUrl(this.router.serializeUrl(route));
  }

  public canSelectStatus(status: TaskStatusEnum): boolean {
    return (
      !this.isModuleDashboard ||
      (status !== 'ready_for_feedback' && status !== 'assess_in_portfolio')
    );
  }

  public isReadyForFeedback(): boolean {
    return this.task.status === 'ready_for_feedback';
  }

  public isSubmittedForPortfolio(): boolean {
    return this.task.status === 'assess_in_portfolio';
  }

  triggerTransition(change: MatSelectChange<TaskStatusEnum>): void {
    const trigger = change.value;

    // Undo the pick; [value] moves the select once the server actually changes task.status
    change.source.value = this.task.status;

    if (!this.canSelectStatus(trigger) || (trigger === 'complete' && !this.task.canMarkComplete)) {
      return;
    }

    if (trigger === 'ready_for_feedback') {
      this.selectReadyForFeedback();
    } else {
      this.task.triggerTransition(trigger);
    }
  }

  private selectReadyForFeedback(): void {
    if (
      this.isTutor &&
      this.task.status !== 'ready_for_feedback' &&
      this.task.requiresFileUpload() &&
      this.task.hasPdf &&
      this.task.submissionDate
    ) {
      this.existingSubmissionChoiceModal.show(this.task);
      return;
    }

    this.uploadSubmission();
  }

  uploadSubmission(): void {
    if (!this.isTutor && this.task.submissionsNotOpen) {
      this.alerts.error('Submissions are not open yet. Request submission access to submit early.');
      return;
    }
    if (this.isTutor && this.task.requiresFileUpload()) {
      this.task.presentTaskSubmissionModal('ready_for_feedback');
      return;
    }

    if (this.task.definition.assessInPortfolioOnly && !this.task.unit.learningModule) {
      this.submissionTypeModalService.show(this.task);
    } else {
      this.task.triggerTransition('ready_for_feedback');
    }
  }

  updateFilesInSubmission(): void {
    if (!this.isTutor && this.task.submissionsNotOpen) {
      return;
    }
    this.task.presentTaskSubmissionModal(this.task.status, true);
  }

  applyForSubmissionAccess(): void {
    if (this.task.blockedByPrerequisiteTasks()) {
      this.alerts.error(
        'You must submit or complete the prerequisite tasks before requesting submission access.',
      );
      return;
    }
    if (!this.task.canApplyForSubmissionAccess()) {
      this.alerts.error(
        this.task.submissionAccessRequestError ||
          'Submission access cannot be requested for this task.',
      );
      return;
    }
    this.submissionAccess.show(this.task, () => {
      this.task.refreshCommentData();
    });
  }

  openDiscussionQrCode(): void {
    const hostName = this.doubtfireConstants.HOST_URL;
    const url = `${hostName}/tutor-discussion?unitId=${this.task.unit.id}&username=${this.userService.currentUser.username}`;
    this.qrModalService.show(
      url,
      'Display this QR code during your class so your tutor can scan it to view your submissions and mark your tasks as complete.',
    );
  }

  applyForExtension(): void {
    this.extensions.show(this.task, () => {
      this.task.refresh();
    });
  }

  openFeedbackAppealModal(): void {
    this.feedbackAppealService.show(this.task);
  }

  public get currentUnitRole(): UnitRole | undefined {
    const currentUser = this.userService.currentUser;
    return this.task?.project?.unit?.staff?.find((ur) => ur.user?.id === currentUser?.id);
  }

  public get isTutor(): boolean {
    if (this.task?.unit?.learningModule) {
      return false;
    }
    return (
      this.currentUnitRole?.role === 'Convenor' ||
      this.currentUnitRole?.role === 'Tutor' ||
      this.userService.currentUser?.systemRole === 'Admin'
    );
  }

  public get canManageStaffTask(): boolean {
    return this.isTutor;
  }
}
