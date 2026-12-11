import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {CommonModule} from '@angular/common';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {MatBadgeModule} from '@angular/material/badge';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatIconModule} from '@angular/material/icon';
import {MatListModule} from '@angular/material/list';
import {MatMenuModule} from '@angular/material/menu';
import {MatTooltipModule} from '@angular/material/tooltip';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {ActivatedRoute, Router, convertToParamMap} from '@angular/router';
import {BehaviorSubject, Subject, of} from 'rxjs';
import {Project, Task, TaskDefinition} from 'src/app/api/models/doubtfire-model';
import {FUnitTaskListComponent} from './unit-task-list.component';

const emptyProvider = {};

const taskDefinition = (
  id: number,
  abbreviation: string,
  startDate = new Date(2026, 0, id + 1),
): TaskDefinition =>
  ({
    id,
    seq: id,
    abbreviation,
    name: abbreviation,
    startDate,
  }) as TaskDefinition;

const taskForDefinition = (definition: TaskDefinition, topWeight: number): Task =>
  ({
    definition,
    topWeight,
  }) as Task;

describe('FUnitTaskListComponent', () => {
  let component: FUnitTaskListComponent;
  let fixture: ComponentFixture<FUnitTaskListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FUnitTaskListComponent],
      imports: [
        CommonModule,
        FormsModule,
        MatBadgeModule,
        MatButtonModule,
        MatCheckboxModule,
        MatIconModule,
        MatListModule,
        MatMenuModule,
        MatTooltipModule,
        NoopAnimationsModule,
      ],
      providers: [
        {provide: Router, useValue: emptyProvider},
        {provide: ActivatedRoute, useValue: {paramMap: of(convertToParamMap({}))}},
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FUnitTaskListComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('renders task definitions when the unit task list has no student tasks', () => {
    const definition = {
      ...taskDefinition(1, 'P1'),
      name: 'Research Proposal',
      targetGradeText: 'Pass',
      isGroupTask: () => false,
      unit: {id: 20},
    } as TaskDefinition;
    component.mode = 'all-tasks';
    component.taskDefinitions = [definition];
    component.tasks = [];
    component.selectedTaskDefinition$ = new BehaviorSubject<TaskDefinition>(null);

    fixture.detectChanges();

    const taskRow = fixture.nativeElement.querySelector('mat-list-item') as HTMLElement;
    expect(taskRow).not.toBeNull();
    const rowText = taskRow.textContent?.replace(/\s+/g, ' ');
    expect(rowText).toContain('Research Proposal');
    expect(rowText).toContain('P1 - Pass Task');
  });

  it('switches the selected task when the reused route parameter changes', async () => {
    const params: Subject<ReturnType<typeof convertToParamMap>> = new Subject();
    const firstTask = taskDefinition(1, 'P1');
    const secondTask = taskDefinition(2, 'P2');
    const selectedTaskDefinition$: BehaviorSubject<TaskDefinition> = new BehaviorSubject(firstTask);
    const routeAwareComponent = new FUnitTaskListComponent(
      emptyProvider as Router,
      {paramMap: params.asObservable()} as ActivatedRoute,
    );
    routeAwareComponent.project = {} as Project;
    routeAwareComponent.taskDefinitions = [firstTask, secondTask];
    routeAwareComponent.tasks = [];
    routeAwareComponent.selectedTaskDefinition$ = selectedTaskDefinition$;
    routeAwareComponent.ngOnInit();

    params.next(convertToParamMap({taskAbbreviation: 'P2'}));
    await Promise.resolve();

    expect(selectedTaskDefinition$.value).toBe(secondTask);
    routeAwareComponent.ngOnDestroy();
  });

  it('opens the first unfinished required module task and honours explicit task links', async () => {
    const params: Subject<ReturnType<typeof convertToParamMap>> = new Subject();
    const optional = taskDefinition(1, 'M1');
    const completed = taskDefinition(2, 'M2');
    const unfinished = taskDefinition(3, 'M3');
    const laterRequired = taskDefinition(4, 'M4');
    const selected: BehaviorSubject<TaskDefinition> = new BehaviorSubject(null);
    const moduleList = new FUnitTaskListComponent(
      emptyProvider as Router,
      {paramMap: params.asObservable()} as ActivatedRoute,
    );
    moduleList.project = {
      unit: {learningModule: true},
      requiredModuleTasks: {
        [completed.id]: ['A'],
        [unfinished.id]: ['A'],
        [laterRequired.id]: ['B'],
      },
    } as Project;
    moduleList.taskDefinitions = [laterRequired, optional, completed, unfinished];
    moduleList.tasks = [{definition: completed, inCompleteState: () => true} as Task];
    moduleList.selectedTaskDefinition$ = selected;
    moduleList.ngOnInit();

    params.next(convertToParamMap({}));
    await Promise.resolve();
    expect(selected.value).toBe(unfinished);

    params.next(convertToParamMap({taskAbbreviation: 'M1'}));
    await Promise.resolve();
    expect(selected.value).toBe(optional);
    moduleList.setSelectedTaskDefinition(optional);
    expect(selected.value).toBe(optional);

    moduleList.tasks = [completed, unfinished, laterRequired].map(
      (definition) => ({definition, inCompleteState: () => true}) as Task,
    );
    params.next(convertToParamMap({}));
    await Promise.resolve();
    expect(selected.value).toBe(optional);

    moduleList.ngOnDestroy();
  });

  it('sorts task definitions by task top weight by default', () => {
    const middlePriorityTask = taskDefinition(0, 'C');
    const lowPriorityTask = taskDefinition(1, 'A');
    const highPriorityTask = taskDefinition(2, 'B');
    component.taskDefinitions = [lowPriorityTask, middlePriorityTask, highPriorityTask];
    component.tasks = [
      taskForDefinition(middlePriorityTask, 1),
      taskForDefinition(lowPriorityTask, 2),
      taskForDefinition(highPriorityTask, 0),
    ];

    component.applyFilters();

    expect(component.filteredTaskDefinitions).toEqual([
      highPriorityTask,
      middlePriorityTask,
      lowPriorityTask,
    ]);
  });

  it('restores top weight order when switching back to default sorting', () => {
    const middlePriorityTask = taskDefinition(0, 'C');
    const lowPriorityTask = taskDefinition(1, 'A');
    const highPriorityTask = taskDefinition(2, 'B');
    component.taskDefinitions = [lowPriorityTask, middlePriorityTask, highPriorityTask];
    component.tasks = [
      taskForDefinition(middlePriorityTask, 1),
      taskForDefinition(lowPriorityTask, 2),
      taskForDefinition(highPriorityTask, 0),
    ];

    component.setSortBy('abbreviation');
    expect(component.filteredTaskDefinitions).toEqual([
      lowPriorityTask,
      highPriorityTask,
      middlePriorityTask,
    ]);

    component.setSortBy('default');
    expect(component.filteredTaskDefinitions).toEqual([
      highPriorityTask,
      middlePriorityTask,
      lowPriorityTask,
    ]);
  });

  it('falls back to task definition sequence when no task is available', () => {
    const firstTask = taskDefinition(0, 'C');
    const secondTask = taskDefinition(1, 'A');
    const thirdTask = taskDefinition(2, 'B');
    component.taskDefinitions = [thirdTask, firstTask, secondTask];

    component.applyFilters();

    expect(component.filteredTaskDefinitions).toEqual([firstTask, secondTask, thirdTask]);
  });

  it('hides tasks beyond the project target grade by default', () => {
    const targetGradeTask = {
      ...taskDefinition(0, 'P'),
      targetGrade: 1,
    } as TaskDefinition;
    const beyondTargetGradeTask = {
      ...taskDefinition(1, 'C'),
      targetGrade: 2,
    } as TaskDefinition;
    component.project = {targetGrade: 1} as Project;
    component.taskDefinitions = [targetGradeTask, beyondTargetGradeTask];

    component.applyFilters();

    expect(component.filteredTaskDefinitions).toEqual([targetGradeTask]);
  });

  it('shows tasks beyond the target grade without adding a filter badge', () => {
    const targetGradeTask = {
      ...taskDefinition(0, 'P'),
      targetGrade: 1,
    } as TaskDefinition;
    const beyondTargetGradeTask = {
      ...taskDefinition(1, 'C'),
      targetGrade: 2,
    } as TaskDefinition;
    component.project = {targetGrade: 1} as Project;
    component.taskDefinitions = [targetGradeTask, beyondTargetGradeTask];

    component.toggleShowBeyondTargetGrade(true);

    expect(component.filteredTaskDefinitions).toEqual([targetGradeTask, beyondTargetGradeTask]);
    expect(component.activeViewPreferenceCount).toBe(0);
    expect(component.hasModifiedViewPreferences).toBe(true);
  });
});
