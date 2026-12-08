import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {BreakpointObserver} from '@angular/cdk/layout';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ActivatedRoute, Router} from '@angular/router';
import {Subject, of} from 'rxjs';
import {Project, Task, TaskDefinition} from 'src/app/api/models/doubtfire-model';
import {ProjectService} from 'src/app/api/services/project.service';
import {ProjectTaskEvent, TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskService} from 'src/app/api/services/task.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {UserService} from 'src/app/api/services/user.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {GlobalStateService} from '../../index/global-state.service';
import {SelectedTaskService} from '../selected-task.service';
import {ProjectDashboardComponent} from './project-dashboard.component';

describe('ProjectDashboardComponent project events', () => {
  let fixture: ComponentFixture<ProjectDashboardComponent>;
  let component: ProjectDashboardComponent;
  let projectEvents: Subject<ProjectTaskEvent>;
  let refreshTask: ReturnType<typeof vi.fn>;
  const inboxSelection: {selectedTask: Task | null} = {selectedTask: null};

  beforeEach(async () => {
    projectEvents = new Subject<ProjectTaskEvent>();
    refreshTask = vi.fn((task: Task) => of(task));
    inboxSelection.selectedTask = null;

    await TestBed.configureTestingModule({
      declarations: [ProjectDashboardComponent],
      providers: [
        {provide: UserService, useValue: {}},
        {provide: ProjectService, useValue: {}},
        {provide: UnitService, useValue: {}},
        {provide: GlobalStateService, useValue: {}},
        {provide: ActivatedRoute, useValue: {}},
        {provide: Router, useValue: {}},
        {provide: BreakpointObserver, useValue: {}},
        {provide: TaskEventsService, useValue: {projectEventsFor: () => projectEvents}},
        {provide: TaskService, useValue: {refreshTask}},
        {provide: SelectedTaskService, useValue: inboxSelection},
        {provide: ConfirmationModalService, useValue: {}},
      ],
    })
      .overrideComponent(ProjectDashboardComponent, {set: {template: ''}})
      .compileComponents();

    fixture = TestBed.createComponent(ProjectDashboardComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
  });

  it('refreshes unread counts while comments are hidden and leaves visible comments to the viewer', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const task = {definition: {id: 7}, project: {id: 20}} as Task;
    const project = {
      id: 20,
      findTaskForDefinition: vi.fn(() => task),
    } as unknown as Project;
    component.selectedTaskDefinition$.next({id: 7} as TaskDefinition);
    component['watchProjectEvents'](project);

    projectEvents.next({event: 'comment_created', taskDefinitionId: 7});
    expect(refreshTask).not.toHaveBeenCalled();

    inboxSelection.selectedTask = task;
    component.commentsCollapsed = true;
    projectEvents.next({event: 'comment_created', taskDefinitionId: 7});
    expect(refreshTask).toHaveBeenCalledTimes(1);

    component.commentsCollapsed = false;
    hidden.mockReturnValue(true);
    projectEvents.next({event: 'comment_created', taskDefinitionId: 7});
    expect(refreshTask).toHaveBeenCalledTimes(2);

    hidden.mockReturnValue(false);
    component.selectedTaskDefinition$.next({id: 8} as TaskDefinition);
    projectEvents.next({event: 'comment_created', taskDefinitionId: 7});
    expect(refreshTask).toHaveBeenCalledTimes(3);

    component.selectedTaskDefinition$.next({id: 7} as TaskDefinition);
    projectEvents.next({event: 'status_changed', taskDefinitionId: 7});
    expect(refreshTask).toHaveBeenCalledTimes(4);
  });
});
