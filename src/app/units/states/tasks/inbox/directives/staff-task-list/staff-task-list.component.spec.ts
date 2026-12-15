import {HotkeysService} from '@ngneat/hotkeys';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {ActivatedRoute, Router} from '@angular/router';
import {of} from 'rxjs';
import {Task, TaskStatusEnum, UserService} from 'src/app/api/models/doubtfire-model';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {CsvResultModalService} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {CsvUploadModalService} from 'src/app/common/modals/csv-upload-modal/csv-upload-modal.service';
import {SidekiqProgressModalService} from 'src/app/common/modals/sidekiq-progress-modal/sidekiq-progress-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {SelectedTaskService} from 'src/app/projects/states/dashboard/selected-task.service';
import {StaffTaskListComponent} from './staff-task-list.component';

const daysFromNow = (days: number): Date => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

const buildTask = (
  overrides: Partial<{
    status: TaskStatusEnum;
    studentName: string;
    deadline: Date;
    submissionDate: Date;
    waitingSince: Date;
    pinned: boolean;
  }> = {},
): Task => {
  const deadline = overrides.deadline ?? daysFromNow(30);
  const submissionDate = 'submissionDate' in overrides ? overrides.submissionDate : daysFromNow(-1);

  return {
    status: overrides.status ?? 'ready_for_feedback',
    numNewComments: 0,
    similarityFlag: false,
    similaritiesDetected: false,
    hasExtensions: false,
    pinned: overrides.pinned ?? false,
    submissionDate,
    // the API falls back to the submission date when nothing is waiting on comments
    waitingSince: overrides.waitingSince ?? submissionDate,
    project: {student: {name: overrides.studentName ?? 'Student'}},
    definition: {id: 1, seq: 1, dueDate: deadline},
    unit: {feedbackWarningThresholdDays: 7, feedbackOverflowThresholdDays: 14},
    daysSinceSubmission: () => (submissionDate ? 1 : 0),
    localDeadlineDate: () => deadline,
  } as unknown as Task;
};

const hotkeysServiceStub = {
  removeShortcuts: () => {},
};
const emptyProvider = {};
const userServiceStub = {currentUser: {systemRole: 'Tutor', name: 'Tutor'}};
const routerStub = {
  navigate: vi.fn(() => Promise.resolve(true)),
};
const snackBarStub = {openFromComponent: vi.fn()};

describe('StaffTaskListComponent', () => {
  let component: StaffTaskListComponent;
  let fixture: ComponentFixture<StaffTaskListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StaffTaskListComponent],
      providers: [
        {provide: SelectedTaskService, useValue: emptyProvider},
        {provide: MatSnackBar, useValue: snackBarStub},
        {provide: AlertService, useValue: emptyProvider},
        {provide: FileDownloaderService, useValue: emptyProvider},
        {provide: MatDialog, useValue: emptyProvider},
        {provide: CsvUploadModalService, useValue: emptyProvider},
        {provide: CsvResultModalService, useValue: emptyProvider},
        {provide: UserService, useValue: userServiceStub},
        {provide: HotkeysService, useValue: hotkeysServiceStub},
        {provide: Router, useValue: routerStub},
        {provide: ActivatedRoute, useValue: emptyProvider},
        {provide: TaskDefinitionService, useValue: emptyProvider},
        {provide: SidekiqProgressModalService, useValue: emptyProvider},
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(StaffTaskListComponent, {set: {template: ''}})
      .compileComponents();
  });

  beforeEach(() => {
    routerStub.navigate.mockReset();
    routerStub.navigate.mockResolvedValue(true);
    snackBarStub.openFromComponent.mockReset();
    userServiceStub.currentUser = {systemRole: 'Tutor', name: 'Tutor'};
    fixture = TestBed.createComponent(StaffTaskListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('redirects an inbox permalink missing from the inbox to the all-students explorer', async () => {
    component.unit = {id: 20} as never;
    component.viewType = 'inbox';
    component.filters = {tutorialIdSelected: 'mine'};
    component.taskData = {
      source: () => of([]),
      selectedTask: null,
      taskKey: {studentId: 6431, taskDefAbbr: 'P2'},
      onSelectedTaskChange: () => {},
      taskDefMode: false,
    };

    (component as unknown as {refreshData: () => void}).refreshData();

    expect(routerStub.navigate).toHaveBeenCalledWith(['/units', 20, 'tasks', 'definition'], {
      queryParams: {
        students: 'all',
        studentId: 6431,
        taskDefAbbr: 'P2',
      },
      replaceUrl: true,
    });
    await Promise.resolve();
    expect(snackBarStub.openFromComponent).toHaveBeenCalledWith(expect.any(Function), {
      data: {unitId: 20, taskKey: {studentId: 6431, taskDefAbbr: 'P2'}},
    });
  });

  it('keeps a returned explorer task open without redirecting again', () => {
    const selectedTask = {taskKey: () => ({studentId: 6431, taskDefAbbr: 'P2'})} as Task;
    component.unit = {id: 20} as never;
    component.viewType = 'inbox';
    component.filters = {tutorialIdSelected: 'all'};
    component.taskData = {
      source: () => of([]),
      selectedTask,
      preserveSelectedTask: true,
      taskKey: selectedTask.taskKey(),
      onSelectedTaskChange: () => {},
      taskDefMode: false,
    };

    (component as unknown as {refreshData: () => void}).refreshData();

    expect(component.taskData.selectedTask).toBe(selectedTask);
    expect(routerStub.navigate).not.toHaveBeenCalled();
  });

  it('fetches the inbox of the staff member a convenor is viewing as', () => {
    const tutorRole = {id: 7, user: {name: 'Tutor'}};
    const source = vi.fn(() => of([]));
    component.unit = {
      id: 20,
      staff: [tutorRole],
      tutorials: [],
      tutorialsForUserName: () => [],
    } as never;
    component.unitRole = {id: 1, role: 'Convenor'} as never;
    component.viewType = 'inbox';
    component.filters = {tutorialIdSelected: 'all'};
    component.taskData = {
      source,
      selectedTask: null,
      taskKey: null,
      onSelectedTaskChange: () => {},
      taskDefMode: false,
    };

    component.studentFilter = [
      {id: 'all', inboxDescription: 'All Students', abbreviation: '__all', forceStream: false},
      {id: 'mine', inboxDescription: 'My Students', abbreviation: '__mine', forceStream: true},
    ];

    expect(component.canViewInboxAs).toBe(true);

    component.viewAsUnitRoleId = 7;
    component.viewAsChanged();

    expect(source).toHaveBeenLastCalledWith(component.unit, undefined, true, 7, false);
    expect(component.filters.tutorialIdSelected).toBe('mine');
  });

  it('lets an admin without a unit role view a tutor inbox', () => {
    userServiceStub.currentUser = {systemRole: 'Admin', name: 'Admin'};
    const tutorRole = {id: 7, user: {name: 'Tutor'}};
    const source = vi.fn(() => of([]));
    component.unit = {
      id: 20,
      staff: [tutorRole],
      tutorials: [],
      tutorialsForUserName: () => [],
    } as never;
    component.unitRole = {role: 'Admin'} as never;
    component.viewType = 'inbox';
    component.filters = {tutorialIdSelected: 'all'};
    component.taskData = {
      source,
      selectedTask: null,
      taskKey: null,
      onSelectedTaskChange: () => {},
      taskDefMode: false,
    };
    component.studentFilter = [
      {id: 'all', inboxDescription: 'All Students', abbreviation: '__all', forceStream: false},
      {id: 'mine', inboxDescription: 'My Students', abbreviation: '__mine', forceStream: true},
    ];

    expect(component.canViewInboxAs).toBe(true);
    component.viewAsUnitRoleId = 7;
    component.viewAsChanged();

    expect(source).toHaveBeenLastCalledWith(component.unit, undefined, true, 7, false);
  });

  it('filters the loaded moderation queue locally even when starting on Mine', () => {
    const source = vi.fn(() => of([]));
    component.unit = {id: 1} as never;
    component.viewType = 'moderation';
    component.filters = {tutorialIdSelected: 'mine'};
    component.taskData = {
      source,
      selectedTask: null,
      taskKey: null,
      onSelectedTaskChange: () => {},
      taskDefMode: false,
    };

    component.refreshTasks();
    component.unitRoleIdChanged();
    expect(source).toHaveBeenCalledOnce();
    component.refreshTasks();
    expect(source).toHaveBeenCalledTimes(2);
  });

  it('shows every unit escalation to convenors while keeping routine moderation scoped', () => {
    const ownRoutine = Object.assign(buildTask(), {
      moderationType: 'random_sample',
      tutorialId: 11,
      tutor: {mentorId: 1},
    });
    const otherEscalation = Object.assign(buildTask(), {
      moderationType: 'escalation',
      tutorialId: 12,
      tutor: {mentorId: 2},
    });
    const otherRoutine = Object.assign(buildTask(), {
      moderationType: 'random_sample',
      tutorialId: 12,
      tutor: {mentorId: 2},
    });
    const otherDefinitionEscalation = Object.assign(buildTask(), {
      moderationType: 'escalation',
      tutorialId: 12,
      tutor: {mentorId: 2},
      definition: {id: 2},
    });

    component.viewType = 'moderation';
    component.filters = {
      taskDefinition: {id: 1} as never,
      tutorials: [{id: 11} as never],
      forceStream: true,
      unitRoleIdSelected: 'mentoring_all',
    };
    component.taskData = {selectedTask: null} as never;
    component.tasks = [otherEscalation, ownRoutine, otherRoutine, otherDefinitionEscalation];

    component.unitRole = {id: 1, role: 'Convenor'} as never;
    component.applyFilters();
    expect(component.filteredTasks).toEqual([otherEscalation, ownRoutine]);

    component.unitRole = {id: 1, role: 'Tutor'} as never;
    component.applyFilters();
    expect(component.filteredTasks).toEqual([ownRoutine]);
  });

  describe('view preferences', () => {
    beforeEach(() => {
      component.unit = {id: 20} as never;
      component.viewType = 'inbox';
      component.filters = {};
      component.taskData = {
        source: () => of([]),
        selectedTask: null,
        taskKey: null,
        onSelectedTaskChange: () => {},
        taskDefMode: false,
      };
    });

    it('filters to the selected statuses and counts what each status holds', () => {
      const discuss = buildTask({status: 'discuss'});
      component.tasks = [buildTask({status: 'ready_for_feedback'}), discuss];

      component.applyFilters();
      expect(component.statusOptions.map((option) => [option.status, option.count])).toEqual([
        ['ready_for_feedback', 1],
        ['discuss', 1],
      ]);

      component.toggleStatus('discuss');

      expect(component.filteredTasks).toEqual([discuss]);
    });

    it('names the default sort after whatever the view is actually ordered by', () => {
      const defaultSort = component.sortOptions.find((option) => option.value === 'default');

      component.viewType = 'inbox';
      expect(component.sortLabelFor(defaultSort)).toBe('Longest waiting');

      // the explorer and moderation have no ordering of their own to name
      component.viewType = 'explorer';
      expect(component.sortLabelFor(defaultSort)).toBe('Default order');

      component.viewType = 'moderation';
      expect(component.sortLabelFor(defaultSort)).toBe('Default order');
    });

    it('names the direction of a date sort rather than showing an arrow', () => {
      component.tasks = [];
      const defaultSort = component.sortOptions.find((option) => option.value === 'default');

      // the default sort is already the active one, so the first click reverses it
      expect(component.sortDirectionLabelFor(defaultSort)).toBe('Oldest first');

      component.setSortBy('default');
      expect(component.sortDirectionLabelFor(defaultSort)).toBe('Newest first');

      component.setSortBy('default');
      expect(component.sortDirectionLabelFor(defaultSort)).toBe('Oldest first');
    });

    it('leaves the default sort fixed in views with no ordering to reverse', () => {
      component.viewType = 'explorer';
      component.tasks = [];
      const defaultSort = component.sortOptions.find((option) => option.value === 'default');

      component.setSortBy('default');
      component.setSortBy('default');

      expect(component.viewPreferences.sortDirection).toBe('asc');
      expect(component.sortDirectionLabelFor(defaultSort)).toBe('');
    });

    it('ranks a comment-only task by when the inbox started waiting on it', () => {
      const commentOnly = buildTask({submissionDate: null, waitingSince: daysFromNow(-10)});
      const submitted = buildTask({submissionDate: daysFromNow(-2)});
      component.tasks = [submitted, commentOnly];

      component.applyFilters();
      expect(component.filteredTasks).toEqual([commentOnly, submitted]);

      component.setSortBy('default');
      expect(component.filteredTasks).toEqual([submitted, commentOnly]);
    });

    it('sorts by feedback deadline and flips direction when the sort is reselected', () => {
      const first = buildTask({deadline: daysFromNow(2)});
      const last = buildTask({deadline: daysFromNow(20)});
      component.tasks = [last, first];

      component.setSortBy('feedbackDeadline');
      expect(component.filteredTasks).toEqual([first, last]);

      component.setSortBy('feedbackDeadline');
      expect(component.filteredTasks).toEqual([last, first]);
    });

    it('counts a reversed default sort as an active preference', () => {
      component.tasks = [];
      expect(component.activeViewPreferenceCount).toBe(0);

      component.setSortBy('default');

      expect(component.viewPreferences.sortDirection).toBe('desc');
      expect(component.activeViewPreferenceCount).toBe(1);
      expect(component.hasModifiedViewPreferences).toBe(true);
    });

    it('clears every active preference on reset', () => {
      component.tasks = [buildTask({status: 'discuss'})];
      component.toggleFilter('similaritiesDetected', true);
      component.toggleStatus('discuss');
      component.setSortBy('feedbackDeadline');
      expect(component.activeViewPreferenceCount).toBe(3);

      component.resetViewPreferences();

      expect(component.activeViewPreferenceCount).toBe(0);
      expect(component.viewPreferences.sortBy).toBe('default');
    });

    it('keeps preferences out of storage so a refresh starts from the default order', () => {
      const setItem = vi.spyOn(Storage.prototype, 'setItem');
      component.tasks = [];

      component.toggleFilter('similaritiesDetected', true);
      component.setSortBy('feedbackDeadline');

      expect(setItem).not.toHaveBeenCalled();
      setItem.mockRestore();
    });
  });

  it('does not redirect again when a permalink is missing from the explorer', () => {
    component.unit = {id: 20} as never;
    component.viewType = 'explorer';
    component.filters = {tutorialIdSelected: 'all'};
    component.taskData = {
      source: () => of([]),
      selectedTask: null,
      taskKey: {studentId: 6431, taskDefAbbr: 'P2'},
      onSelectedTaskChange: () => {},
      taskDefMode: true,
    };

    (component as unknown as {refreshData: () => void}).refreshData();

    expect(routerStub.navigate).not.toHaveBeenCalled();
  });

  it('requests withdrawn students only while the Explorer checkbox is checked', () => {
    const source = vi.fn(() => of([]));
    component.unit = {id: 20} as never;
    component.viewType = 'explorer';
    component.filters = {tutorialIdSelected: 'all', taskDefinition: {id: 1} as never};
    component.taskData = {
      source,
      selectedTask: null,
      taskKey: null,
      onSelectedTaskChange: () => {},
      taskDefMode: true,
    };

    component.toggleFilter('showWithdrawnStudents', true);
    expect(source).toHaveBeenLastCalledWith(component.unit, undefined, false, undefined, true);

    component.resetViewPreferences();
    expect(source).toHaveBeenLastCalledWith(component.unit, undefined, false, undefined, false);
  });
});
