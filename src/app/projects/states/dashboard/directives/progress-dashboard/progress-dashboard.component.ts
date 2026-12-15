import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {Project} from 'src/app/api/models/project';
import {GradeDefinition} from 'src/app/api/models/unit';
import {UnitContentLink} from 'src/app/api/models/unit-content-link';
import {ProjectService} from 'src/app/api/services/project.service';
import {UserService} from 'src/app/api/services/user.service';
import {EditProfileDialogService} from 'src/app/common/modals/edit-profile-dialog/edit-profile-dialog.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {GradeService} from 'src/app/common/services/grade.service';
import {UnitContentViewerComponent} from '../../../content/unit-content-viewer.component';

@Component({
  selector: 'f-progress-dashboard',
  templateUrl: './progress-dashboard.component.html',
  styleUrls: ['./progress-dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProgressDashboardComponent implements OnInit {
  @Input() project: Project;
  @Input() showSubmittedGrade?: boolean = false;
  @Output() doUpdateTargetGrade: EventEmitter<void> = new EventEmitter();

  grades: {names: Record<number, string>; values: number[]} = {
    names: this.gradeService.grades,
    values: this.gradeService.gradeValues,
  };
  numberOfTasks = {
    completed: 0,
    remaining: 0,
  };
  public contentLinks: UnitContentLink[] = [];

  constructor(
    private gradeService: GradeService,
    private projectService: ProjectService,
    private alertService: AlertService,
    private userService: UserService,
    private dialog: MatDialog,
    private editProfileDialogService: EditProfileDialogService,
  ) {}

  ngOnInit(): void {
    this.grades.values = this.gradeService.gradeValuesFor(this.project.unit);
    this.grades.names = Object.fromEntries(
      this.project.unit.gradeDefinitions.map((definition) => [definition.value, definition.label]),
    );
    this.updateTaskCompletionValues();
    this.project?.refreshBurndownChartData();
    this.contentLinks = [...this.project.unit.contentLinks];
  }

  public get viewingOtherStudentProject(): boolean {
    const role = this.project?.unit?.myRole;
    const currentUser = this.userService.currentUser;

    return !!role && role !== 'Student' && this.project?.student?.id !== currentUser?.id;
  }

  /**
   * Convenors (of this unit) and admins can open the student's profile from the header.
   * Everyone else just sees the name as plain text.
   */
  public get canEditStudentProfile(): boolean {
    const unitRole = this.project?.unit?.myRole;

    return (
      unitRole === 'Convenor' ||
      unitRole === 'Admin' ||
      this.userService.currentUser?.systemRole === 'Admin'
    );
  }

  public openStudentProfile(): void {
    if (!this.canEditStudentProfile || !this.project?.student) {
      return;
    }

    this.editProfileDialogService.openDialog(this.project.student, 'edit');
  }

  public get targetGradeDefinitions(): GradeDefinition[] {
    return this.project.unit.gradeDefinitions.filter((definition) => definition.value >= 0);
  }

  public get hasGradeContentLinks(): boolean {
    return this.contentLinks.some((link) => link.contextType === 'grade');
  }

  public get gradeOverviewContentLink(): UnitContentLink | undefined {
    return this.contentLinks.find(
      (link) => link.contextType === 'grade_overview' && link.contextKey === 'overview',
    );
  }

  public contentLinkForGrade(grade: GradeDefinition): UnitContentLink | undefined {
    return this.contentLinks.find(
      (link) => link.contextType === 'grade' && link.contextKey === grade.id,
    );
  }

  public contentRoute(): unknown[] {
    return ['/units', this.project.unit.id, 'content'];
  }

  public contentQueryParamsForLink(link: UnitContentLink): {q?: string} {
    return link.route === '/' ? {} : {q: link.route};
  }

  public openContentForGrade(grade: GradeDefinition): void {
    const link = this.contentLinkForGrade(grade);

    if (!link) {
      return;
    }

    this.dialog.open(UnitContentViewerComponent, {
      data: {
        contentRoute: link.route,
        contentSiteId: link.unitContentSiteId,
        unit: this.project.unit,
      },
      height: '90vh',
      maxWidth: 'calc(100vw - 32px)',
      panelClass: 'overflow-hidden',
      width: 'calc(100vw - 32px)',
    });
  }

  updateTargetGrade(newGrade: number): void {
    this.project.targetGrade = newGrade;
    this.projectService.update(this.project).subscribe({
      next: (project) => {
        project.refreshBurndownChartData();
        this.updateTaskCompletionValues();
        this.doUpdateTargetGrade.emit();
        this.alertService.success('Updated target grade successfully', 2000);
      },
      error: (error) => {
        console.error('Error updating target grade:', error);
        this.alertService.error('Failed to update target grade', 4000);
      },
    });
  }

  private updateTaskCompletionValues(): void {
    const completedTasks = this.project.numberTasks('complete');
    this.numberOfTasks = {
      completed: completedTasks,
      remaining: this.project.activeTasks().length - completedTasks,
    };
  }
}
