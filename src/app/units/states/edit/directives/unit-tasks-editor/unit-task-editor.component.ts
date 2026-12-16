import {addWeeks} from 'date-fns';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {MatTableDataSource} from '@angular/material/table';
import {Subscription} from 'rxjs';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {GradeDefinition, Unit} from 'src/app/api/models/unit';
import {FeedbackTemplateService} from 'src/app/api/services/feedback-template.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {
  CsvResult,
  CsvResultModalService,
} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {CsvUploadModalService} from 'src/app/common/modals/csv-upload-modal/csv-upload-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {AddModuleTaskDialogComponent} from './add-module-task-dialog/add-module-task-dialog.component';
import {TaskDateChange} from './due-date-gantt/due-date-gantt.component';

@Component({
  selector: 'f-unit-task-editor',
  templateUrl: 'unit-task-editor.component.html',
  styleUrls: ['unit-task-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UnitTaskEditorComponent implements OnInit, OnDestroy {
  @Input() unit: Unit;

  public taskDefinitionSource: MatTableDataSource<TaskDefinition> = new MatTableDataSource([]);
  public filter: string = '';
  public selectedTaskDefinition: TaskDefinition;
  public isTaskListCollapsed: boolean = false;

  public dueDateSource: MatTableDataSource<TaskDefinition> = new MatTableDataSource([]);

  public manageDueDates: boolean = false;

  public dueDateMode: 'date' | 'weekDay' | 'gantt' = 'date';
  readonly savingDates: Set<number> = new Set();

  // Monday first, valued by Date#getDay
  public readonly weekDays = [1, 2, 3, 4, 5, 6, 0].map((value) => ({
    value,
    label: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][value],
  }));

  public get weekOptions(): number[] {
    const lastWeek = Math.max(this.unit.weekNumber(this.unit.endDate) ?? 1, 1);
    return Array.from({length: lastWeek}, (_, index) => index + 1);
  }

  public weekOf(date: Date | null): number | null {
    return date ? this.unit.weekNumber(date) : null;
  }

  public dayOf(date: Date | null): number | null {
    return date ? new Date(date).getDay() : null;
  }

  // The feedback deadline belongs to the task itself, so it is shown at the task's minimum grade.
  setFeedbackDeadline(td: TaskDefinition, value: Date | null): void {
    this.saveDateChange({task: td, field: 'deadline', value});
  }

  setFeedbackDeadlineWeekDay(td: TaskDefinition, week: number, day: number): void {
    const date = this.unit.dateForWeekAndDay(week, day);
    if (date) {
      this.setFeedbackDeadline(td, date);
    }
  }

  setGradeStartWeekDay(
    td: TaskDefinition,
    grade: GradeDefinition,
    week: number,
    day: number,
  ): void {
    const date = this.unit.dateForWeekAndDay(week, day);
    if (date) {
      this.setGradeStartDate(td, grade, date);
    }
  }

  setGradeDueWeekDay(td: TaskDefinition, grade: GradeDefinition, week: number, day: number): void {
    const date = this.unit.dateForWeekAndDay(week, day);
    if (date) {
      this.setGradeDueDate(td, grade, date);
    }
  }

  protected get gradeNames(): Record<number, string> {
    return Object.fromEntries(
      this.unit.gradeDefinitions.map((definition) => [definition.value, definition.label]),
    );
  }

  public get gradeColumns(): GradeDefinition[] {
    return this.unit.gradeDefinitions.filter((definition) => definition.value >= 0);
  }

  public get dueDateColumns(): string[] {
    return [
      'taskDefinition',
      ...this.gradeColumns.map((definition) => this.gradeColumnId(definition)),
    ];
  }

  public gradeColumnId(grade: GradeDefinition): string {
    return `grade-${grade.value}`;
  }

  isStartAfterTarget(td: TaskDefinition, grade: GradeDefinition): boolean {
    const start = this.getGradeStartDate(td, grade);
    const target = this.getGradeDueDate(td, grade);
    if (!start || !target) {
      return false;
    }
    return new Date(start).getTime() > new Date(target).getTime();
  }

  getGradeStartDate(td: TaskDefinition, grade: GradeDefinition): Date | null {
    return grade.value === td.targetGrade
      ? td.startDate
      : (td.gradeStartDate(grade.value) ?? td.startDate);
  }

  isFallbackStartDate(td: TaskDefinition, grade: GradeDefinition): boolean {
    return grade.value !== td.targetGrade && !td.gradeStartDate(grade.value);
  }

  setGradeStartDate(td: TaskDefinition, grade: GradeDefinition, value: Date | null): void {
    this.saveDateChange({task: td, grade, field: 'start', value});
  }

  getGradeDueDate(td: TaskDefinition, grade: GradeDefinition): Date | null {
    return grade.value === td.targetGrade
      ? td.targetDate
      : (td.gradeTargetDate(grade.value) ?? td.targetDate);
  }

  isFallbackTargetDate(td: TaskDefinition, grade: GradeDefinition): boolean {
    return grade.value !== td.targetGrade && !td.gradeTargetDate(grade.value);
  }

  setGradeDueDate(td: TaskDefinition, grade: GradeDefinition, value: Date | null): void {
    this.saveDateChange({task: td, grade, field: 'target', value});
  }

  hasMinimumGradeDateOverride(td: TaskDefinition): boolean {
    return (
      td.targetGrade > 0 &&
      (!!td.gradeStartDate(td.targetGrade) || !!td.gradeTargetDate(td.targetGrade))
    );
  }

  clearMinimumGradeDateOverride(td: TaskDefinition): void {
    this.saveDateChange({task: td, field: 'reset', value: null});
  }

  saveDateChange(change: TaskDateChange): void {
    const {task} = change;
    const previous = {
      startDate: task.startDate,
      targetDate: task.targetDate,
      dueDate: task.dueDate,
      gradeDueDates: task.gradeDueDates.map((dates) => ({...dates})),
    };
    this.applyDateChange(change);
    this.savingDates.add(task.id);
    this.saveTaskDefinition(task, () => Object.assign(task, previous)).add(() => {
      this.savingDates.delete(task.id);
      // Rebuild the chart from the saved or restored dates.
      this.dueDateSource.data = [...this.dueDateSource.data];
      this.changeDetector.markForCheck();
    });
  }

  private applyDateChange({task, field, grade, value}: TaskDateChange): void {
    const gradeValue = grade?.value ?? task.targetGrade;
    switch (field) {
      case 'range':
        this.applyStartDate(task, gradeValue, value.start);
        this.applyTargetDate(task, gradeValue, value.target);
        break;
      case 'start':
        this.applyStartDate(task, gradeValue, value);
        break;
      case 'target':
        this.applyTargetDate(task, gradeValue, value);
        break;
      case 'deadline':
        task.dueDate = value;
        break;
      case 'reset':
        task.setGradeStartDate(gradeValue, null);
        task.setGradeTargetDate(gradeValue, null);
        break;
    }
  }

  private applyStartDate(task: TaskDefinition, grade: number, value: Date | null): void {
    if (grade !== task.targetGrade) {
      task.setGradeStartDate(grade, value);
      return;
    }
    task.startDate = value;
    if (grade > 0 && task.gradeStartDate(grade)) {
      task.setGradeStartDate(grade, null);
    }
  }

  private applyTargetDate(task: TaskDefinition, grade: number, value: Date | null): void {
    if (grade !== task.targetGrade) {
      task.setGradeTargetDate(grade, value);
      return;
    }
    task.targetDate = value;
    if (grade > 0 && task.gradeTargetDate(grade)) {
      task.setGradeTargetDate(grade, null);
    }
  }

  constructor(
    private dialog: MatDialog,
    private changeDetector: ChangeDetectorRef,
    private taskDefinitionService: TaskDefinitionService,
    private feedbackTemplateService: FeedbackTemplateService,
    private alerts: AlertService,
    private csvResultModalService: CsvResultModalService,
    private csvUploadModal: CsvUploadModalService,
    private confirmationModal: ConfirmationModalService,
  ) {
    this.taskDefinitionSource.filterPredicate = (data: TaskDefinition, filter: string) =>
      data.matches(filter);
    this.dueDateSource.filterPredicate = this.taskDefinitionSource.filterPredicate;
  }

  ngOnInit(): void {
    this.subscriptions.push(
      this.unit.taskDefinitionCache.values.subscribe((taskDefinitions) => {
        this.updateTaskList(taskDefinitions);
      }),
    );
  }

  public saveTaskDefinition(taskDefinition: TaskDefinition, rollback?: () => void): Subscription {
    return taskDefinition.save().subscribe({
      next: () => {
        this.alerts.success('Task Saved');
        taskDefinition.setOriginalSaveData(this.taskDefinitionService.mapping);
      },
      error: (error) => {
        rollback?.();
        this.alerts.error(`Failed to update task: ${error}`, 6000);
      },
    });
  }

  public openModuleTaskPicker(): void {
    const dialog = this.dialog.open<AddModuleTaskDialogComponent, Unit, TaskDefinition[]>(
      AddModuleTaskDialogComponent,
      {
        width: '1000px',
        height: '640px',
        maxWidth: '95vw',
        maxHeight: '92dvh',
        data: this.unit,
      },
    );
    this.subscriptions.push(
      dialog.afterClosed().subscribe((placements) => {
        if (!placements?.length) {
          return;
        }

        this.manageDueDates = false;
        this.filter = '';
        this.applyFilter('');
        this.selectTaskDefinition(placements[0]);
        this.alerts.success(placements.length === 1 ? 'Module task added' : 'Module tasks added');
        this.unit.refresh();
      }),
    );
  }

  private updateTaskList(taskDefinitions: readonly TaskDefinition[]): void {
    // Match the unit API's start-date and abbreviation ordering.
    const orderedTasks = [...taskDefinitions].sort(
      (a, b) =>
        (a.startDate?.valueOf() ?? Number.NEGATIVE_INFINITY) -
          (b.startDate?.valueOf() ?? Number.NEGATIVE_INFINITY) ||
        (a.abbreviation ?? '').localeCompare(b.abbreviation ?? '', undefined, {
          sensitivity: 'base',
        }),
    );
    this.taskDefinitionSource.data = orderedTasks;
    this.dueDateSource.data = orderedTasks;
    this.changeDetector.markForCheck();
  }

  private subscriptions: Subscription[] = [];
  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  public selectTaskDefinition(taskDefinition: TaskDefinition) {
    if (this.selectedTaskDefinition === taskDefinition) {
      return;
    }

    this.selectedTaskDefinition = taskDefinition;
    this.changeDetector.markForCheck();
    if (taskDefinition.isNew) {
      return;
    }

    // Record original save data if none present
    if (!this.selectedTaskDefinition.hasOriginalSaveData) {
      this.selectedTaskDefinition.setOriginalSaveData(this.taskDefinitionService.mapping);
    }

    this.feedbackTemplateService
      .query({contextType: 'task_definitions', contextId: this.selectedTaskDefinition.id}, {})
      .subscribe({
        error: () => this.alerts.error('Error loading task feedback templates.'),
      });
  }

  public isSelectedTaskDefinition(taskDefinition: TaskDefinition): boolean {
    return this.selectedTaskDefinition === taskDefinition;
  }

  public toggleTaskListCollapsed(): void {
    this.isTaskListCollapsed = !this.isTaskListCollapsed;
  }

  applyFilter(filterValue: string) {
    if (!this.taskDefinitionSource) {
      return;
    }

    this.taskDefinitionSource.filter = filterValue.trim().toLowerCase();
    this.dueDateSource.filter = this.taskDefinitionSource.filter;

    this.selectedTaskDefinition = null;
  }

  private guessTaskAbbreviation() {
    if (this.unit.learningModule) {
      const abbreviations = new Set(this.unit.taskDefinitions.map((task) => task.abbreviation));
      let number = 1;
      while (abbreviations.has(`${this.unit.code}-${number}`)) {
        number++;
      }
      return `${this.unit.code}-${number}`;
    }

    if (this.unit.taskDefinitions.length == 0) {
      return '1.1P';
    } else {
      const lastAbbr = this.unit.taskDefinitions[this.unit.taskDefinitions.length - 1].abbreviation;
      const regex = /(.*)(\d+)(\D*)/;
      const match = regex.exec(lastAbbr);
      if (match) {
        return `${match[1]}${parseInt(match[2]) + 1}${match[3]}`;
      } else {
        return `${lastAbbr}1`;
      }
    }
  }

  public taskDefinitionHasChanges(taskDefinition: TaskDefinition): boolean {
    return taskDefinition.isNew || taskDefinition.hasChanges(this.taskDefinitionService.mapping);
  }

  public deleteTaskDefinition(taskDefinition: TaskDefinition) {
    const isModuleTask = !!taskDefinition.moduleTaskDefinitionId;
    const title = isModuleTask ? 'Remove Module Task' : 'Delete Task';
    const message = isModuleTask
      ? 'Remove this task from this unit? Shared student work will be kept in the learning module.'
      : 'Are you sure you want to delete this task? This action is final and will delete student work associated with this task.';
    this.confirmationModal.show(`${title} ${taskDefinition.abbreviation}`, message, () => {
      this.unit.deleteTaskDefinition(taskDefinition);
    });
  }

  public uploadTaskDefinitionsCsv() {
    this.csvUploadModal.show(
      'Upload Task Definitions as CSV',
      'Keep module_unit_id and module_task_definition_id unchanged to link shared tasks. Tasks exported directly from a module use this unit’s default dates, grade and weighting.',
      {file: {name: 'Task Definition CSV Data', type: 'csv'}},
      this.unit.getTaskDefinitionBatchUploadUrl(),
      (response: CsvResult) => {
        // at least one student?
        this.csvResultModalService.show('Task Definition Import Results', response);
        if (response.success.length > 0) {
          this.unit.refresh();
        }
      },
    );
  }

  public uploadTaskResourcesZip() {
    this.csvUploadModal.show(
      'Upload Task Sheets and Resources as Zip',
      'Upload a ZIP of task sheets and resources.',
      {file: {name: 'Task Sheets and Resources', type: 'zip'}},
      this.unit.taskUploadUrl,
      (response: CsvResult) => {
        // at least one student?
        this.csvResultModalService.show('Task Sheet and Resources Import Results', response);
        if (response.success.length > 0) {
          this.unit.refresh();
        }
      },
    );
  }

  public createTaskDefinition() {
    const abbr = this.guessTaskAbbreviation();
    const task = new TaskDefinition(this.unit);

    task.name = `Task ${abbr}`;
    task.abbreviation = abbr;
    task.description = 'New Description';
    if (!this.unit.learningModule) {
      task.startDate = new Date();
      task.targetDate = addWeeks(new Date(), 2);
    }
    task.uploadRequirements = [];
    task.weighting = 4;
    task.targetGrade = 0;
    task.restrictStatusUpdates = false;
    task.staffManagedTask = false;
    task.plagiarismWarnPct = 80;
    task.isGraded = false;
    task.maxQualityPts = 0;
    task.tutorialStream = this.unit.tutorialStreams[0];

    this.selectedTaskDefinition = task;
  }
}
