import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {NO_ERRORS_SCHEMA, SimpleChange} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {EMPTY, Observable, Subject, of} from 'rxjs';
import {
  Project,
  Task,
  TaskComment,
  TaskCommentService,
  TaskService,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {FeedbackTemplateService} from 'src/app/api/services/feedback-template.service';
import {TaskEvent, TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskPresenceService} from 'src/app/api/services/task-presence.service';
import {CommentsModalService} from 'src/app/common/modals/comments-modal/comments-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {SelectedTaskService} from 'src/app/projects/states/dashboard/selected-task.service';
import {TaskCommentsViewerComponent} from './task-comments-viewer.component';

const taskCommentServiceStub = {
  commentAdded$: EMPTY,
  fetchAll: vi.fn((): Observable<TaskComment[]> => of([])),
};
const taskStatusUpdated$: Subject<unknown> = new Subject();
const taskServiceStub = {taskStatusUpdated$};
const feedbackTemplateServiceStub = {
  query: vi.fn(() => of([])),
};
const taskEventsServiceStub = {
  eventsFor: vi.fn((): Observable<TaskEvent> => EMPTY),
};
const emptyProvider = {};

describe('TaskCommentsViewerComponent', () => {
  let component: TaskCommentsViewerComponent;
  let fixture: ComponentFixture<TaskCommentsViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskCommentsViewerComponent],
      providers: [
        {provide: TaskCommentService, useValue: taskCommentServiceStub},
        {provide: FeedbackTemplateService, useValue: feedbackTemplateServiceStub},
        {provide: UserService, useValue: emptyProvider},
        {provide: TaskService, useValue: taskServiceStub},
        {provide: DoubtfireConstants, useValue: emptyProvider},
        {provide: CommentsModalService, useValue: emptyProvider},
        {provide: AlertService, useValue: emptyProvider},
        {provide: TaskEventsService, useValue: taskEventsServiceStub},
        {provide: SelectedTaskService, useValue: emptyProvider},
        {provide: TaskPresenceService, useValue: {presenceFor: vi.fn(() => EMPTY)}},
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(TaskCommentsViewerComponent, {set: {template: ''}})
      .compileComponents();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    fixture = TestBed.createComponent(TaskCommentsViewerComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('scrolls to the latest comment when the comments panel becomes visible', () => {
    const scrollDown = vi.spyOn(component, 'scrollDown');

    component.ngOnChanges({
      commentsVisible: new SimpleChange(false, true, false),
    });

    expect(scrollDown).toHaveBeenCalledOnce();
  });

  it('defers the task-switch fetch until collapsed comments become visible', () => {
    const task = {project: {id: 20}, definition: {id: 7}} as Task;
    const fetchComments = vi.spyOn(component, 'fetchComments').mockImplementation(() => undefined);
    component.commentsVisible = false;
    component.task = task;

    component.ngOnChanges({task: new SimpleChange(null, task, true)});
    expect(fetchComments).not.toHaveBeenCalled();

    component.commentsVisible = true;
    component.ngOnChanges({commentsVisible: new SimpleChange(false, true, false)});
    expect(fetchComments).toHaveBeenCalledOnce();
    expect(fetchComments).toHaveBeenCalledWith(task, true);
  });

  it('fetches once on reopening after live events arrive while comments are collapsed', () => {
    const events: Subject<TaskEvent> = new Subject();
    taskEventsServiceStub.eventsFor.mockReturnValueOnce(events);
    const task = {
      project: {id: 20},
      definition: {id: 7},
      getSubmissionDetails: vi.fn(() => EMPTY),
    } as unknown as Task;
    const fetchComments = vi.spyOn(component, 'fetchComments').mockImplementation(() => undefined);
    component.task = task;
    component.ngOnChanges({task: new SimpleChange(null, task, true)});
    expect(fetchComments).toHaveBeenCalledWith(task, true);
    fetchComments.mockClear();

    component.commentsVisible = false;
    component.ngOnChanges({commentsVisible: new SimpleChange(true, false, false)});
    events.next('comment_created');
    events.next('comment_created');
    events.next('reconnected');
    expect(fetchComments).not.toHaveBeenCalled();

    component.commentsVisible = true;
    component.ngOnChanges({commentsVisible: new SimpleChange(false, true, false)});
    expect(fetchComments).toHaveBeenCalledOnce();
    expect(fetchComments).toHaveBeenCalledWith(task, false);

    component.commentsVisible = false;
    component.ngOnChanges({commentsVisible: new SimpleChange(true, false, false)});
    component.commentsVisible = true;
    component.ngOnChanges({commentsVisible: new SimpleChange(false, true, false)});
    expect(fetchComments).toHaveBeenCalledOnce();
  });

  it('defers the task-switch fetch until the browser tab is visible', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const task = {project: {id: 20}, definition: {id: 7}} as Task;
    const fetchComments = vi.spyOn(component, 'fetchComments').mockImplementation(() => undefined);
    component.task = task;

    component.ngOnChanges({task: new SimpleChange(null, task, true)});
    expect(fetchComments).not.toHaveBeenCalled();

    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(fetchComments).toHaveBeenCalledOnce();
    expect(fetchComments).toHaveBeenCalledWith(task, true);
  });

  it('defers live comments while hidden and drops the pending fetch if the viewer closes', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const events: Subject<TaskEvent> = new Subject();
    taskEventsServiceStub.eventsFor.mockReturnValueOnce(events);
    const task = {
      project: {id: 20},
      definition: {id: 7},
      getSubmissionDetails: vi.fn(() => EMPTY),
    } as unknown as Task;
    const fetchComments = vi.spyOn(component, 'fetchComments').mockImplementation(() => undefined);
    component.task = task;
    component.ngOnChanges({task: new SimpleChange(null, task, true)});
    fetchComments.mockClear();

    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    events.next('comment_created');
    events.next('reconnected');
    expect(fetchComments).not.toHaveBeenCalled();

    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(fetchComments).toHaveBeenCalledOnce();
    expect(fetchComments).toHaveBeenCalledWith(task, false);

    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    events.next('comment_created');
    component.ngOnDestroy();
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(fetchComments).toHaveBeenCalledOnce();
  });

  it('refreshes comments only when the displayed task status changes', () => {
    const displayedTask = {project: {id: 20}, definition: {id: 7}};
    const fetchComments = vi.spyOn(component, 'fetchComments').mockImplementation(() => undefined);
    component.project = displayedTask.project as typeof component.project;
    component.task = displayedTask as typeof component.task;

    taskStatusUpdated$.next({project: {id: 20}, definition: {id: 8}});
    expect(fetchComments).not.toHaveBeenCalled();

    taskStatusUpdated$.next(displayedTask);
    expect(fetchComments).toHaveBeenCalledWith(displayedTask, false);
  });

  it('stops listening to the old task when selection is cleared', () => {
    const events: Subject<TaskEvent> = new Subject();
    taskEventsServiceStub.eventsFor.mockReturnValueOnce(events);
    const task = {project: {id: 20}, definition: {id: 7}} as Task;
    const fetchComments = vi.spyOn(component, 'fetchComments').mockImplementation(() => undefined);

    component.task = task;
    component.ngOnChanges({task: new SimpleChange(null, task, true)});
    fetchComments.mockClear();

    component.task = null;
    component.ngOnChanges({task: new SimpleChange(task, null, false)});
    events.next('comment_created');

    expect(events.observed).toBe(false);
    expect(fetchComments).not.toHaveBeenCalled();
  });

  it('refreshes cached comments once and only loads staff templates on demand', () => {
    vi.useFakeTimers();
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const project = {
      id: 5,
      unit: {id: 20, currentUserIsStaff: true},
    } as Project;
    const task = {
      comments: [{id: 7}],
      definition: {id: 310},
      project,
      unit: project.unit,
      commentCache: {
        get: vi.fn(),
        add: vi.fn(),
        set: vi.fn(),
        delete: vi.fn(),
      },
      refreshCommentData: vi.fn(),
    } as unknown as Task;
    component.task = task;
    component.ngOnChanges({task: new SimpleChange(null, task, true)});

    expect(component.loading).toBe(false);
    vi.advanceTimersByTime(200);
    expect(taskCommentServiceStub.fetchAll).toHaveBeenCalledOnce();
    expect(feedbackTemplateServiceStub.query).not.toHaveBeenCalled();

    component.loadFeedbackTemplates();
    expect(feedbackTemplateServiceStub.query).toHaveBeenCalledWith(
      {contextType: 'units', contextId: 20},
      {},
    );
    expect(feedbackTemplateServiceStub.query).toHaveBeenCalledWith(
      {contextType: 'task_definitions', contextId: 310},
      {},
    );
  });

  it('keeps newer comments when an older fetch responds last', () => {
    const olderResponse: Subject<TaskComment[]> = new Subject();
    const newerResponse: Subject<TaskComment[]> = new Subject();
    taskCommentServiceStub.fetchAll
      .mockReturnValueOnce(olderResponse)
      .mockReturnValueOnce(newerResponse);

    const cachedComments: Map<number, TaskComment> = new Map();
    const project = {id: 20, unit: {currentUserIsStaff: false}} as Project;
    const task = {
      project,
      definition: {id: 7},
      get comments() {
        return [...cachedComments.values()];
      },
      commentCache: {
        get: (id: number) => cachedComments.get(id),
        add: (comment: TaskComment) => cachedComments.set(comment.id, comment),
        set: (id: number, comment: TaskComment) => cachedComments.set(id, comment),
        delete: (id: number) => cachedComments.delete(id),
      },
      refreshCommentData: vi.fn(),
    } as unknown as Task;
    const originalComment = {id: 1, commentType: 'text'} as TaskComment;
    const newComment = {id: 2, commentType: 'text'} as TaskComment;
    component.project = project;
    component.task = task;

    component.fetchComments(task, false);
    component.fetchComments(task, false);
    newerResponse.next([originalComment, newComment]);
    olderResponse.next([originalComment]);

    expect(olderResponse.observed).toBe(false);
    expect([...cachedComments.keys()]).toEqual([1, 2]);
    expect(task.refreshCommentData).toHaveBeenCalledOnce();
  });
});
