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
import {Subscription, finalize} from 'rxjs';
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
import {
  AddModuleTaskDialogComponent,
  AddModuleTaskDialogData,
  ModuleTaskDraftSelection,
} from './add-module-task-dialog/add-module-task-dialog.component';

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
  public savingModulePlacement: TaskDefinition | null = null;
  private readonly moduleDrafts: Map<
    number,
    {task: TaskDefinition; prerequisiteIds: ReadonlySet<number>}
  > = new Map();

  public dueDateSource: MatTableDataSource<TaskDefinition> = new MatTableDataSource([]);

  public manageDueDates: boolean = false;

  public dueDateMode: 'date' | 'weekDay' = 'date';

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
    td.dueDate = value;
    this.saveTaskDefinition(td);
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
    if (grade.value === td.targetGrade) {
      td.startDate = value;
      if (grade.value > 0 && td.gradeStartDate(grade.value)) {
        td.setGradeStartDate(grade.value, null);
      }
    } else {
      td.setGradeStartDate(grade.value, value);
    }
    this.saveTaskDefinition(td);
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
    if (grade.value === td.targetGrade) {
      td.targetDate = value;
      if (grade.value > 0 && td.gradeTargetDate(grade.value)) {
        td.setGradeTargetDate(grade.value, null);
      }
    } else {
      td.setGradeTargetDate(grade.value, value);
    }
    this.saveTaskDefinition(td);
  }

  hasMinimumGradeDateOverride(td: TaskDefinition): boolean {
    return (
      td.targetGrade > 0 &&
      (!!td.gradeStartDate(td.targetGrade) || !!td.gradeTargetDate(td.targetGrade))
    );
  }

  clearMinimumGradeDateOverride(td: TaskDefinition): void {
    td.setGradeStartDate(td.targetGrade, null);
    td.setGradeTargetDate(td.targetGrade, null);
    this.saveTaskDefinition(td);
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

  public saveTaskDefinition(taskDefinition: TaskDefinition) {
    if (taskDefinition.isNew && taskDefinition.moduleTaskDefinitionId) {
      this.saveModuleTaskDraft(taskDefinition);
      return;
    }
    taskDefinition.save().subscribe({
      next: () => {
        this.alerts.success('Task Saved');
        taskDefinition.setOriginalSaveData(this.taskDefinitionService.mapping);
      },
      error: (error) => {
        this.alerts.error(`Failed to update task: ${error}`, 6000);
      },
    });
  }

  public openModuleTaskPicker(): void {
    const addedTaskIds = new Set(
      this.unit.taskDefinitions.map((task) => task.moduleTaskDefinitionId),
    );
    const dialog = this.dialog.open<
      AddModuleTaskDialogComponent,
      AddModuleTaskDialogData,
      ModuleTaskDraftSelection[]
    >(AddModuleTaskDialogComponent, {
      width: '1000px',
      height: '640px',
      maxWidth: '95vw',
      maxHeight: '92dvh',
      data: {addedTaskIds, draftTaskIds: new Set(this.moduleDrafts.keys())},
    });
    this.subscriptions.push(
      dialog.afterClosed().subscribe((selection) => {
        if (selection?.length) {
          this.addModuleTaskDrafts(selection);
        }
      }),
    );
  }

  private addModuleTaskDrafts(selection: ModuleTaskDraftSelection[]): void {
    const added = new Set(this.unit.taskDefinitions.map((task) => task.moduleTaskDefinitionId));
    let first: TaskDefinition | undefined;
    for (const {definition, prerequisiteIds} of selection) {
      if (added.has(definition.id) || this.moduleDrafts.has(definition.id)) {
        continue;
      }
      const task = new TaskDefinition(this.unit);
      task.moduleTaskDefinitionId = definition.id;
      task.name = definition.name;
      task.abbreviation = definition.abbreviation;
      task.description = definition.description;
      task.lockAssessmentsToTutorialStream = definition.lockAssessmentsToTutorialStream;
      task.targetGrade = this.gradeColumns[0]?.value;
      task.weighting = 4;
      task.startDate = this.unit.startDate || new Date();
      task.targetDate = this.unit.endDate || addWeeks(new Date(), 2);
      task.dueDate = task.targetDate;
      task.tutorialStream = this.unit.tutorialStreams[0];
      this.moduleDrafts.set(definition.id, {task, prerequisiteIds});
      first ??= task;
    }
    if (first) {
      this.manageDueDates = false;
      this.filter = '';
      this.applyFilter('');
      this.updateTaskList();
      this.selectTaskDefinition(first);
    }
  }

  private saveModuleTaskDraft(task: TaskDefinition): void {
    const moduleTaskId = task.moduleTaskDefinitionId;
    const draft = this.moduleDrafts.get(moduleTaskId);
    if (!draft || this.savingModulePlacement) {
      return;
    }
    const pending = [...draft.prerequisiteIds]
      .map((id) => this.moduleDrafts.get(id)?.task)
      .find((prerequisite) => prerequisite?.isNew);
    if (pending) {
      this.alerts.error(
        `Save ${pending.abbreviation} first. It is a prerequisite for ${task.abbreviation}.`,
      );
      this.selectTaskDefinition(pending);
      return;
    }
    if (
      !this.gradeColumns.some((grade) => grade.value === task.targetGrade) ||
      !Number.isInteger(task.weighting) ||
      !task.startDate ||
      !task.targetDate
    ) {
      this.alerts.error(
        'Set the target grade, weighting, start date and target date before saving.',
      );
      return;
    }

    this.savingModulePlacement = task;
    task
      .save()
      .pipe(
        finalize(() => {
          this.savingModulePlacement = null;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: (placement) => {
          this.moduleDrafts.delete(moduleTaskId);
          placement.setOriginalSaveData(this.taskDefinitionService.mapping);
          this.updateTaskList();
          if (this.selectedTaskDefinition === task) {
            this.selectedTaskDefinition = placement;
          }
          this.alerts.success('Module task added');
          this.unit.refresh();
        },
        error: (error) => this.alerts.error(`Could not add module task: ${error}`),
      });
  }

  private updateTaskList(taskDefinitions = this.unit.taskDefinitions): void {
    const added = new Set(taskDefinitions.map((task) => task.moduleTaskDefinitionId));
    const drafts = [...this.moduleDrafts.values()]
      .map(({task}) => task)
      .filter((task) => task.isNew && !added.has(task.moduleTaskDefinitionId));
    this.taskDefinitionSource.data = [...taskDefinitions, ...drafts];
    this.dueDateSource.data = [...taskDefinitions];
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
    if (taskDefinition.isNew) {
      this.moduleDrafts.delete(taskDefinition.moduleTaskDefinitionId);
      this.updateTaskList();
      if (this.selectedTaskDefinition === taskDefinition) {
        this.selectedTaskDefinition = null;
      }
      return;
    }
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
      'Upload a CSV of task definitions.',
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
