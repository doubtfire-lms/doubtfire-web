import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {NO_ERRORS_SCHEMA, SimpleChange} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ActivatedRoute, provideRouter} from '@angular/router';
import {BehaviorSubject, EMPTY} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskService} from 'src/app/api/services/task.service';
import {UserService} from 'src/app/api/services/user.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {DashboardViews, SelectedTaskService} from '../../selected-task.service';
import {TaskDashboardComponent} from './task-dashboard.component';

const emptyProvider = {};

describe('TaskDashboardComponent', () => {
  let component: TaskDashboardComponent;
  let fixture: ComponentFixture<TaskDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskDashboardComponent],
      providers: [
        provideRouter([]),
        {provide: TaskService, useValue: emptyProvider},
        {provide: TaskEventsService, useValue: {eventsFor: () => EMPTY}},
        {provide: FileDownloaderService, useValue: emptyProvider},
        {provide: ActivatedRoute, useValue: emptyProvider},
        {provide: UserService, useValue: emptyProvider},
        {provide: SelectedTaskService, useValue: {currentView$: new BehaviorSubject(null)}},
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(TaskDashboardComponent, {set: {template: ''}})
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TaskDashboardComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    localStorage.removeItem('submissionViewer');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  function createTask() {
    return {
      hasPdf: true,
      definition: {getTaskPDFUrl: vi.fn()},
      submissionPreviewUrl: vi.fn(),
      submissionUrl: vi.fn(),
      submittedFilesUrl: vi.fn(),
      getSubmissionDetails: vi.fn(() => EMPTY),
    };
  }

  it('requests submission details once when the task changes', () => {
    const task = createTask();
    component.ngOnChanges({task: new SimpleChange(null, task, true)});
    expect(task.getSubmissionDetails).toHaveBeenCalledOnce();
  });

  it('remembers the file viewer across tasks and saves switching back to PDF', () => {
    function openSubmission() {
      const previousTask = component.task;
      component.task = createTask() as unknown as Task;
      component.ngOnChanges({task: new SimpleChange(previousTask, component.task, !previousTask)});
      component.setSelectedDashboardView(DashboardViews.submission);
    }

    openSubmission();
    expect(component.submissionPdfVisible).toBe(true);

    component.toggleSubmissionView();
    expect(localStorage.getItem('submissionViewer')).toBe('files');
    component = TestBed.createComponent(TaskDashboardComponent).componentInstance;
    openSubmission();
    expect(component.submissionPdfVisible).toBe(false);

    component.toggleSubmissionView();
    expect(localStorage.getItem('submissionViewer')).toBe('pdf');
    openSubmission();
    expect(component.submissionPdfVisible).toBe(true);
  });

  it('allows the task tutor to open their own moderation notes', () => {
    const tutorRole = {id: 9, role: 'Tutor', user: {id: 42}};
    const userService = TestBed.inject(UserService);
    userService.currentUser = {id: 42, systemRole: 'Tutor'} as never;
    component.task = {unit: {staff: [tutorRole]}, tutor: tutorRole} as never;

    expect(component.canAccessTutorNotes).toBe(true);
  });
});
