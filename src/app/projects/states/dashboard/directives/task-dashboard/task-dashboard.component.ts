import {Location} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import {MatTabChangeEvent} from '@angular/material/tabs';
import {ActivatedRoute, Params, Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {UnitRole} from 'src/app/api/models/doubtfire-model';
import {ModuleTaskPlacement} from 'src/app/api/models/project';
import {Task} from 'src/app/api/models/task';
import {TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskService} from 'src/app/api/services/task.service';
import {UserService} from 'src/app/api/services/user.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {TaskAssessmentModalService} from 'src/app/common/modals/task-assessment-modal/task-assessment-modal.service';
import {
  prefersSubmissionPdf,
  saveSubmissionViewerPreference,
} from 'src/app/common/task-file-viewer/submission-viewer-preference';
import {SelectedTaskService} from '../../selected-task.service';
import {DashboardViews} from '../../selected-task.service';

@Component({
  selector: 'f-task-dashboard',
  templateUrl: './task-dashboard.component.html',
  styleUrls: ['./task-dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskDashboardComponent implements OnInit, OnChanges, OnDestroy {
  @Input() task: Task;
  @Input() pdfUrl: string;
  public DashboardViews = DashboardViews;

  public taskStatusData: {
    keys: TaskService['markedStatuses'];
    help: TaskService['helpDescriptions'];
    icons: TaskService['statusIcons'];
    labels: TaskService['statusLabels'];
    class: TaskService['statusClass'];
  };
  public tutor = false;
  public urls: {
    taskSubmissionPdfAttachmentUrl: string;
    taskFilesUrl: string;
    taskSheetPdfUrl?: string;
    taskSubmissionPdfUrl?: string;
  };
  public currentView: DashboardViews;
  public currentIndex = 0;
  public showSubmissionPdf = true;

  private requestedDestination?: Params;
  private openedAssessmentId?: number;
  private taskEventsSub?: Subscription;

  private readonly tabViews: DashboardViews[] = [
    DashboardViews.details,
    DashboardViews.task,
    DashboardViews.submission,
    DashboardViews.submission_history,
    DashboardViews.similarity,
    DashboardViews.staff_notes,
    DashboardViews.tutor_notes,
  ];

  onTabChange(event: MatTabChangeEvent) {
    const view = this.tabViews[event.index];
    if (view !== undefined) {
      this.setSelectedDashboardView(view);
    }
  }

  constructor(
    private taskService: TaskService,
    private taskEventsService: TaskEventsService,
    private fileDownloader: FileDownloaderService,
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private userService: UserService,
    private taskAssessmentModal: TaskAssessmentModalService,
    public selectedTaskService: SelectedTaskService,
  ) {}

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

  ngOnInit(): void {
    this.tutor =
      this.currentUnitRole !== undefined || this.userService.currentUser?.systemRole === 'Admin';
    this.setSelectedDashboardView(DashboardViews.details);

    // Subscribed rather than read once, because ngOnChanges runs before ngOnInit
    // resets the view, and because navigating between tasks keeps this component.
    this.route.queryParams.subscribe((params) => {
      this.requestedDestination = params;
      this.applyRequestedDestination();
    });
    this.selectedTaskService.currentView$.subscribe((view) => {
      this.currentView = this.canAccessDashboardView(view) ? view : DashboardViews.details;
      this.currentIndex = this.tabIndexForView(this.currentView);
    });

    this.taskStatusData = {
      keys: this.taskService.markedStatuses.slice().sort((a, b) => {
        return this.taskService.statusSeq.get(a) - this.taskService.statusSeq.get(b);
      }),
      help: this.taskService.helpDescriptions,
      icons: this.taskService.statusIcons,
      labels: this.taskService.statusLabels,
      class: this.taskService.statusClass,
    };
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.task) {
      this.taskEventsSub?.unsubscribe();
    }
    if (changes.task?.currentValue) {
      const task = changes.task.currentValue as Task;
      task.getSubmissionDetails().subscribe();
      this.taskEventsSub = this.taskEventsService.eventsFor(task).subscribe((event) => {
        if (event === 'submission_processed') {
          task.assumeSubmissionPdfReady();
          this.urls.taskSubmissionPdfUrl = task.submissionPreviewUrl();
        }
      });
      this.showSubmissionPdf = prefersSubmissionPdf();
      this.urls = {
        taskSheetPdfUrl: changes.task.currentValue.definition.getTaskPDFUrl(),
        taskSubmissionPdfUrl: changes.task.currentValue.submissionPreviewUrl(),
        taskSubmissionPdfAttachmentUrl: changes.task.currentValue.submissionUrl(true),
        taskFilesUrl: changes.task.currentValue.submittedFilesUrl(),
      };
      this.setSelectedDashboardView(DashboardViews.details);
      this.applyRequestedDestination();
    }
  }

  ngOnDestroy(): void {
    this.taskEventsSub?.unsubscribe();
  }

  /**
   * Honours the query params a notification navigates with. Needs both the task
   * and the params, which arrive in either order.
   */
  private applyRequestedDestination(): void {
    if (!this.task || !this.requestedDestination) {
      return;
    }

    const view = DashboardViews[this.requestedDestination.view as keyof typeof DashboardViews];
    if (view !== undefined) {
      this.setSelectedDashboardView(view);
    }

    const assessmentId = Number(this.requestedDestination.overseerAssessmentId);
    if (assessmentId && assessmentId !== this.openedAssessmentId) {
      this.openedAssessmentId = assessmentId;
      this.taskAssessmentModal.show(this.task, assessmentId);
    }
  }

  setSelectedDashboardView(view: DashboardViews): void {
    const nextView = this.canAccessDashboardView(view) ? view : DashboardViews.details;
    this.selectedTaskService.currentView$.next(nextView);
    this.currentView = nextView;
    this.currentIndex = this.tabIndexForView(nextView);
  }

  public toggleSubmissionView(): void {
    this.showSubmissionPdf = !this.submissionPdfVisible;
    saveSubmissionViewerPreference(this.showSubmissionPdf);
    this.setSelectedDashboardView(DashboardViews.submission);
  }

  public get submissionPdfVisible(): boolean {
    return (
      this.currentView === DashboardViews.submission &&
      this.showSubmissionPdf &&
      !!this.task?.hasPdf
    );
  }

  private tabIndexForView(view: DashboardViews): number {
    const index = this.tabViews.indexOf(view);
    return index >= 0 ? index : 0;
  }

  private canAccessDashboardView(view: DashboardViews): boolean {
    switch (view) {
      case DashboardViews.similarity:
      case DashboardViews.submission_history:
      case DashboardViews.staff_notes:
      case DashboardViews.discussion_prompts:
        return this.canAccessStaffViews;
      case DashboardViews.tutor_notes:
        return this.canAccessTutorNotes;
      default:
        return true;
    }
  }

  public get canAccessStaffViews(): boolean {
    if (this.task?.unit?.learningModule) {
      return false;
    }
    return (
      this.tutor || !!this.currentUnitRole || this.userService.currentUser?.systemRole === 'Admin'
    );
  }

  public get canManageStaffTask(): boolean {
    if (this.task?.unit?.learningModule) {
      return false;
    }
    return (
      this.currentUnitRole?.role === 'Convenor' ||
      this.currentUnitRole?.role === 'Tutor' ||
      this.userService.currentUser?.systemRole === 'Admin'
    );
  }

  public get currentUnitRole(): UnitRole | undefined {
    const currentUser = this.userService.currentUser;
    if (!currentUser) {
      return undefined;
    }

    return this.task?.unit?.staff?.find((ur) => ur.user?.id === currentUser.id);
  }

  public get canAccessTutorNotes(): boolean {
    const tutor = this.task?.tutor;
    if (!tutor) {
      return false;
    }

    if (!this.currentUnitRole && this.userService.currentUser?.systemRole !== 'Admin') {
      return false;
    }

    tutor.unit = this.task.unit;

    return (
      this.userService.currentUser?.systemRole === 'Admin' ||
      this.currentUnitRole?.role === 'Convenor' ||
      tutor.id === this.currentUnitRole?.id ||
      (tutor.mentor && tutor.mentor.id === this.currentUnitRole?.id)
    );
  }

  downloadSubmission() {
    this.fileDownloader.downloadFile(this.urls.taskSubmissionPdfAttachmentUrl, 'submission.pdf');
  }

  downloadSubmittedFiles() {
    this.fileDownloader.downloadFile(this.urls.taskFilesUrl, 'submitted-files.zip');
  }
}
