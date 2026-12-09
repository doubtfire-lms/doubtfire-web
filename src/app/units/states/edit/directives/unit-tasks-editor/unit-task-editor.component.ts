import {addWeeks, format} from 'date-fns';
import {ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {Subscription} from 'rxjs';
import {LearningModule, ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {GradeDefinition, Unit} from 'src/app/api/models/unit';
import {FeedbackTemplateService} from 'src/app/api/services/feedback-template.service';
import {LearningModuleService} from 'src/app/api/services/learning-module.service';
import {ModuleTaskDefinitionService} from 'src/app/api/services/module-task-definition.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {
  CsvResult,
  CsvResultModalService,
} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {CsvUploadModalService} from 'src/app/common/modals/csv-upload-modal/csv-upload-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';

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
  public learningModules: LearningModule[] = [];
  public selectedModuleTaskId: number | null = null;
  public importGrade: number | null = null;
  public importWeighting = 4;
  public importStartDate = '';
  public importTargetDate = '';
  public importDueDate = '';
  public importingModuleTask = false;

  public get availableModuleTasks(): ModuleTaskDefinition[] {
    return this.learningModules.flatMap((module) => module.taskDefinitions);
  }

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
    private learningModuleService: LearningModuleService,
    private moduleTaskDefinitionService: ModuleTaskDefinitionService,
    private taskDefinitionService: TaskDefinitionService,
    private feedbackTemplateService: FeedbackTemplateService,
    private alerts: AlertService,
    private csvResultModalService: CsvResultModalService,
    private csvUploadModal: CsvUploadModalService,
    private confirmationModal: ConfirmationModalService,
  ) {
    this.taskDefinitionSource.filterPredicate = (data: TaskDefinition, filter: string) =>
      data.matches(filter);
  }

  ngOnInit(): void {
    this.importStartDate = format(this.unit.startDate || new Date(), 'yyyy-MM-dd');
    this.importTargetDate = format(this.unit.endDate || addWeeks(new Date(), 2), 'yyyy-MM-dd');
    this.importDueDate = this.importTargetDate;
    this.importGrade = this.unit.gradeDefinitions.find((grade) => grade.value >= 0)?.value ?? null;
    this.learningModuleService.query().subscribe({
      next: (modules) => {
        this.learningModules = modules;
      },
      error: (error) => this.alerts.error(`Could not load learning modules: ${error}`),
    });
    this.subscriptions.push(
      this.unit.taskDefinitionCache.values.subscribe((taskDefinitions) => {
        this.taskDefinitionSource.data = taskDefinitions;
      }),
    );
  }

  public saveTaskDefinition(taskDefinition: TaskDefinition) {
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

  public importModuleTask(): void {
    if (!this.selectedModuleTaskId || this.importGrade === null || this.importingModuleTask) {
      return;
    }
    this.importingModuleTask = true;
    const definition = this.availableModuleTasks.find(
      (task) => task.id === this.selectedModuleTaskId,
    );
    if (!definition) {
      this.importingModuleTask = false;
      return;
    }
    this.moduleTaskDefinitionService
      .placeInUnit(definition, this.unit, {
        target_grade: this.importGrade,
        weighting: this.importWeighting,
        start_date: this.importStartDate,
        target_date: this.importTargetDate,
        due_date: this.importDueDate,
      })
      .subscribe({
        next: () => {
          this.importingModuleTask = false;
          this.alerts.success('Module task added with its prerequisites');
          this.unit.refresh();
        },
        error: (error) => {
          this.importingModuleTask = false;
          this.alerts.error(`Could not add module task: ${error}`);
        },
      });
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

    this.selectedTaskDefinition = null;
  }

  private guessTaskAbbreviation() {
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
    return taskDefinition.hasChanges(this.taskDefinitionService.mapping);
  }

  public deleteTaskDefinition(taskDefinition: TaskDefinition) {
    this.confirmationModal.show(
      `Delete Task ${taskDefinition.abbreviation}`,
      'Are you sure you want to delete this task? This action is final and will delete student work associated with this task.',
      () => {
        this.unit.deleteTaskDefinition(taskDefinition);
        //TODO: reinstate ProgressModal.show "Deleting Task #{task.abbreviation}", 'Please wait while student projects are updated.', promise
      },
    );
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
    task.startDate = new Date();
    task.targetDate = addWeeks(new Date(), 2);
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
