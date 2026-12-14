import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {BreakpointObserver} from '@angular/cdk/layout';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ActivatedRoute, Router} from '@angular/router';
import {Subject, of} from 'rxjs';
import {Project, Task, TaskDefinition, Unit} from 'src/app/api/models/doubtfire-model';
import {CampusService} from 'src/app/api/services/campus.service';
import {GroupService} from 'src/app/api/services/group.service';
import {ProjectService} from 'src/app/api/services/project.service';
import {ProjectTaskEvent, TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskOutcomeAlignmentService} from 'src/app/api/services/task-outcome-alignment.service';
import {TaskService} from 'src/app/api/services/task.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {UserService} from 'src/app/api/services/user.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {GlobalStateService} from '../../index/global-state.service';
import {SelectedTaskService} from '../selected-task.service';
import {ProjectDashboardComponent} from './project-dashboard.component';

describe('ProjectDashboardComponent', () => {
  let fixture: ComponentFixture<ProjectDashboardComponent>;
  let component: ProjectDashboardComponent;
  let projectEvents: Subject<ProjectTaskEvent>;
  let http: HttpTestingController;
  const inboxSelection: {selectedTask: Task | null} = {selectedTask: null};

  beforeEach(async () => {
    projectEvents = new Subject<ProjectTaskEvent>();
    inboxSelection.selectedTask = null;

    await TestBed.configureTestingModule({
      declarations: [ProjectDashboardComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        CampusService,
        GroupService,
        ProjectService,
        TaskOutcomeAlignmentService,
        TaskService,
        {provide: AlertService, useValue: {error: vi.fn()}},
        {provide: UserService, useValue: {}},
        {provide: UnitService, useValue: {}},
        {provide: GlobalStateService, useValue: {}},
        {provide: ActivatedRoute, useValue: {}},
        {provide: Router, useValue: {}},
        {provide: BreakpointObserver, useValue: {observe: () => of({matches: false})}},
        {provide: TaskEventsService, useValue: {projectEventsFor: () => projectEvents}},
        {provide: SelectedTaskService, useValue: inboxSelection},
        {provide: ConfirmationModalService, useValue: {}},
      ],
    })
      .overrideComponent(ProjectDashboardComponent, {set: {template: ''}})
      .compileComponents();

    fixture = TestBed.createComponent(ProjectDashboardComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    fixture.destroy();
    vi.restoreAllMocks();
  });

  describe('opening an imported module task', () => {
    let project: Project;
    let definition: TaskDefinition;
    let projects: ProjectService;
    const linked = {id: 42, task_definition_id: 7, module_task_id: 93, status: 'complete'};
    const openRequest = () =>
      http.expectOne(
        (req) =>
          req.method === 'POST' && req.url.endsWith('/projects/20/task_def_id/7/module_task'),
      );

    beforeEach(() => {
      const unit = Object.assign(new Unit(), {id: 10, active: true});
      definition = Object.assign(new TaskDefinition(unit), {
        id: 7,
        abbreviation: 'MAP1',
        moduleTaskDefinitionId: 12,
      });
      unit.taskDefinitionCache.add(definition);
      project = Object.assign(new Project(unit), {id: 20});
      projects = TestBed.inject(ProjectService);
      project.updateFromJson({tasks: []}, projects.mapping);
      vi.spyOn(projects, 'get').mockReturnValue(of(project));
      component.project$ = of(project);
      fixture.detectChanges();
    });

    it('loads shared progress on first selection and reuses the saved task on later visits', () => {
      const placeholder = project.findTaskForDefinition(7);
      expect(placeholder.id).toBeUndefined();
      component.selectedTaskDefinition$.next(definition);
      expect(component.openingModuleTask).toBe(true);
      openRequest().flush(linked);

      expect(component.openingModuleTask).toBe(false);
      expect(project.tasks).toHaveLength(1);
      expect(project.taskCache.has('MAP1')).toBe(false);
      expect(project.taskCache.get(42)).toBe(placeholder);
      expect(project.findTaskForDefinition(7)).toMatchObject({
        id: 42,
        moduleTaskId: 93,
        status: 'complete',
      });
      component.selectedTaskDefinition$.next(null);
      component.selectedTaskDefinition$.next(definition);
      http.expectNone((req) => req.method === 'POST');
    });

    it('drops the placeholder if a project refresh loads the linked task first', () => {
      project.updateFromJson({tasks: [linked]}, projects.mapping);
      component.selectedTaskDefinition$.next(definition);
      expect(project.tasks).toHaveLength(1);
      expect(project.findTaskForDefinition(7).id).toBe(42);
      http.expectNone((req) => req.method === 'POST');
    });

    it('keeps the placeholder after a failed request so the student can reopen the task', () => {
      component.selectedTaskDefinition$.next(definition);
      openRequest().flush({}, {status: 500, statusText: 'Server error'});
      expect(component.openingModuleTask).toBe(false);
      expect(project.taskCache.has('MAP1')).toBe(true);
      component.selectedTaskDefinition$.next(null);
      component.selectedTaskDefinition$.next(definition);
      openRequest().flush(linked);
      expect(project.tasks).toHaveLength(1);
      expect(project.findTaskForDefinition(7).moduleTaskId).toBe(93);
    });

    it('leaves historical, withdrawn and standalone tasks untouched', () => {
      project.unit.active = false;
      component.selectedTaskDefinition$.next(definition);
      project.unit.active = true;
      project.enrolled = false;
      component.selectedTaskDefinition$.next(definition);
      project.enrolled = true;
      definition.moduleTaskDefinitionId = null;
      component.selectedTaskDefinition$.next(definition);
      http.expectNone((req) => req.method === 'POST');
    });
  });

  it('refreshes unread counts while comments are hidden and leaves visible comments to the viewer', () => {
    const refreshTask = vi
      .spyOn(TestBed.inject(TaskService), 'refreshTask')
      .mockImplementation((task) => of(task));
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
