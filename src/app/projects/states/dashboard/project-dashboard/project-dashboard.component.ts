/* eslint-disable @typescript-eslint/no-explicit-any */
import {CdkDragEnd, CdkDragMove, CdkDragStart} from '@angular/cdk/drag-drop';
import {BreakpointObserver} from '@angular/cdk/layout';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {
  BehaviorSubject,
  EMPTY,
  Observable,
  Subject,
  Subscription,
  catchError,
  combineLatest,
  filter,
  finalize,
  first,
  groupBy,
  map,
  mergeMap,
  of,
  switchMap,
  takeUntil,
} from 'rxjs';
import {Project, TaskDefinition} from 'src/app/api/models/doubtfire-model';
import {ProjectService} from 'src/app/api/services/project.service';
import {TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskService} from 'src/app/api/services/task.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {UserService} from 'src/app/api/services/user.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {GlobalStateService, ViewType} from '../../index/global-state.service';

@Component({
  selector: 'f-project-dashboard',
  templateUrl: './project-dashboard.component.html',
  styleUrl: './project-dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProjectDashboardComponent implements OnInit, OnDestroy {
  @Input() public project$: Observable<Project>;
  @Input() public defaultTaskListCollapsed = false;
  @Input() public taskSelectionUrlBase: unknown[] | null = null;
  @Input() public showSubmittedGrade?: boolean = false;
  @Input() public set taskListWidth(width: number | undefined) {
    if (typeof width === 'number') {
      this._leftWidth = width;
    }
  }

  @Output() public taskListWidthChange: EventEmitter<number> = new EventEmitter();

  /**
   * The currently selected task definition - selected in the unit task list.
   * This is crated here, and passed to children to interact with and share across context.
   */
  public selectedTaskDefinition$: BehaviorSubject<TaskDefinition> =
    new BehaviorSubject<TaskDefinition>(null);

  subs$: Observable<unknown> = of(true);
  readonly skeletonRows = Array.from({length: 20}, (_, index) => index);
  readonly skeletonWeeks = Array.from({length: 14}, (_, index) => index);
  private readonly projectSubject: BehaviorSubject<Project> = new BehaviorSubject(null);

  private readonly destroy$: Subject<void> = new Subject();

  private readonly plannerPromptCooldownMs = 10 * 60 * 1000; //10 minutes
  private projectReady = false;
  private projectEventsSub: Subscription;
  public openingModuleTask = false;

  projectTasks = [];

  constructor(
    private currentUser: UserService,
    private projectService: ProjectService,
    private unitService: UnitService,
    private globalStateService: GlobalStateService,
    private route: ActivatedRoute,
    private router: Router,
    private breakpointObserver: BreakpointObserver,
    private taskEventsService: TaskEventsService,
    private taskService: TaskService,
    private confirmationModalService: ConfirmationModalService,
  ) {}

  public readonly taskListCollapsedWidth = 75;
  public readonly taskListExpandedWidth = 400;
  public readonly taskListCollapseThreshold = 125;
  private _leftWidth = this.taskListExpandedWidth;
  public lastX;
  public startWidth = 0;

  public startLeftX = 0;
  public isCommentsNarrow = false;
  public commentsCollapsed = false;

  private readonly commentsBreakpoint = '(max-width: 999.98px)';

  private forceTaskPlannerCheck = false;

  public get commentsPanelCollapsed(): boolean {
    return this.commentsCollapsed;
  }

  public get taskListCollapsed(): boolean {
    return this.leftWidth < this.taskListCollapseThreshold;
  }

  public get leftWidth(): number {
    return this._leftWidth;
  }

  public set leftWidth(width: number) {
    this._leftWidth = width;
    this.taskListWidthChange.emit(width);
  }

  public isProjectTaskListReady(project: Project): boolean {
    return (
      this.projectReady &&
      !!project?.id &&
      !!project.unit?.id &&
      project.targetGrade !== undefined &&
      project.targetGrade !== null
    );
  }

  public taskDefinitionsForProject(project: Project): readonly TaskDefinition[] {
    if (!this.isProjectTaskListReady(project)) {
      return [];
    }

    return project.unit.taskDefinitions;
  }

  startedDragging(event: CdkDragStart, boundary: HTMLElement) {
    document.body.classList.add('split-pane-resizing');
    event.source.element.nativeElement.classList.add('hovering');
    const rect = boundary.getBoundingClientRect();
    // x relative to the container
    this.startLeftX = (event.event as MouseEvent).clientX - rect.left;
    this.startWidth = this.leftWidth;
  }

  dragging(event: CdkDragMove, boundary: HTMLElement) {
    const rect = boundary.getBoundingClientRect();
    const x = (event.event as MouseEvent).clientX - rect.left;

    const delta = x - this.startLeftX;
    const newWidth = this.startWidth + delta;

    this.leftWidth = Math.max(this.taskListCollapsedWidth, Math.min(500, newWidth));

    // keep the handle visually glued to the divider
    event.source.reset();
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  stoppedDragging(event: CdkDragEnd, _div: HTMLDivElement) {
    document.body.classList.remove('split-pane-resizing');
    event.source.element.nativeElement.classList.remove('hovering');
  }

  ngOnInit(): void {
    this.breakpointObserver
      .observe(this.commentsBreakpoint)
      .pipe(takeUntil(this.destroy$))
      .subscribe(({matches}) => {
        this.isCommentsNarrow = matches;
        this.commentsCollapsed = matches;
        window.dispatchEvent(new Event('resize'));
      });

    if (this.defaultTaskListCollapsed) {
      this.leftWidth = this.taskListCollapsedWidth;
    }

    const initialProject$ =
      this.project$ ?? of(this.route.parent?.snapshot.data.project as Project);
    this.project$ = this.projectSubject.asObservable();

    combineLatest([this.project$, this.selectedTaskDefinition$])
      .pipe(
        switchMap(([project, definition]) => {
          if (
            !definition?.moduleTaskDefinitionId ||
            !project?.unit?.isActive ||
            project.enrolled === false
          ) {
            return EMPTY;
          }

          // The task list also contains unsaved placeholders for unstarted tasks.
          const task = project.findTaskForDefinition(definition.id);
          if (task?.id > 0 || task?.moduleProgressReadOnly) {
            return EMPTY;
          }

          this.openingModuleTask = true;
          return this.taskService.openModuleTask(project, definition).pipe(
            catchError(() => EMPTY),
            finalize(() => (this.openingModuleTask = false)),
          );
        }),
        takeUntil(this.destroy$),
      )
      .subscribe();

    initialProject$.pipe(first()).subscribe((project) => {
      this.projectSubject.next(project);
      this.loadProject(
        project?.id ?? Number(this.route.parent?.snapshot.paramMap.get('projectId')),
      );
    });

    window.dispatchEvent(new Event('resize'));
  }

  ngOnDestroy(): void {
    document.body.classList.remove('split-pane-resizing');
    this.projectEventsSub?.unsubscribe();
    this.destroy$.next();
    this.destroy$.complete();
  }

  public toggleCommentsPanel(): void {
    this.commentsCollapsed = !this.commentsCollapsed;
    window.dispatchEvent(new Event('resize'));
  }

  private loadProject(projectId: number): void {
    if (!projectId) {
      return;
    }

    const ids = {id: projectId};
    const mappingCompleteCallback = (project: Project) => this.loadUnit(project);
    // Shared task statuses may have changed in another unit since the last visit.
    const request = this.projectService.cache.get(projectId)?.unit?.learningModule
      ? this.projectService.fetch(ids, {mappingCompleteCallback})
      : this.projectService.get(ids, {cacheBehaviourOnGet: 'cacheQuery', mappingCompleteCallback});

    request.subscribe({
      error: () => {
        this.projectService.cache.delete(projectId);
        this.router.navigate(['/home']);
      },
    });
  }

  private loadUnit(project: Project): void {
    const unitId = project.unit?.id;
    if (!unitId) {
      this.showLoadedProject(project);
      return;
    }

    this.unitService.loadDetails(unitId).subscribe({
      next: (unit) => {
        project.unit = unit;
        unit.studentCache.add(project);
        this.showLoadedProject(project);
      },
      error: () => {
        this.showLoadedProject(project);
      },
    });
  }

  private showLoadedProject(project: Project): void {
    this.projectReady = true;
    this.globalStateService.setView(ViewType.PROJECT, project);
    // Publish the loaded project first so a linked module task opens only once.
    this.projectSubject.next(project);

    // Resolve a task link before rendering the progress dashboard and fetching engagements.
    const abbreviation = this.route.snapshot.paramMap.get('taskAbbreviation');
    if (abbreviation) {
      this.selectedTaskDefinition$.next(
        project.unit?.taskDefinitions.find((task) => task.abbreviation === abbreviation) ?? null,
      );
    }
    this.watchProjectEvents(project);

    const overdueTasks = project.unit.learningModule
      ? []
      : project.activeTasks().filter((t) => !t.inFinalState() && t.daysPastDueDate() > 0);

    this.forceTaskPlannerCheck = overdueTasks.length >= 3;

    if (
      this.forceTaskPlannerCheck &&
      project.unit?.allowFlexibleDates &&
      this.currentUser.currentUser?.role === 'Student'
    ) {
      const storageKey = `planner_prompt_dismissed_${project.id}`;
      const lastDismissed = Number(localStorage.getItem(storageKey) || 0);
      const isCooldownActive = Date.now() - lastDismissed < this.plannerPromptCooldownMs;

      if (!isCooldownActive) {
        const recordDismissal = () => {
          localStorage.setItem(storageKey, Date.now().toString());
        };

        this.confirmationModalService.show(
          'Update your Task Planner',
          `${overdueTasks.length} of your tasks are past their target dates. The Task Planner shows your tasks on a timeline and lets you adjust your planned dates. Open it to see what needs attention and decide what to work on next.`,
          () => {
            this.router.navigate(['/projects', project.id, 'plan']);
          },
          recordDismissal,
          'Go to Task Planner',
          'Dismiss',
          false, // hideCancel
          true, // disableClose
        );
      }
    }
  }

  // Keeps each task's status and unread count in the list current
  private watchProjectEvents(project: Project): void {
    this.projectEventsSub?.unsubscribe();
    this.projectEventsSub = this.taskEventsService
      .projectEventsFor(project)
      .pipe(
        map(({event, taskDefinitionId}) => {
          const task = project.findTaskForDefinition(taskDefinitionId);
          const commentsInView =
            this.selectedTaskDefinition$.value?.id === taskDefinitionId &&
            !this.commentsPanelCollapsed &&
            !document.hidden;
          const definition = task?.definition ?? project.unit?.taskDef(taskDefinitionId);
          return {
            task,
            definition,
            skip: !!task && event === 'comment_created' && commentsInView,
          };
        }),
        // The visible comments viewer marks new comments read; refreshing too could race it back to unread
        filter(
          ({task, definition, skip}) => (!!task || !!definition?.moduleTaskDefinitionId) && !skip,
        ),
        groupBy(({definition}) => definition.id),
        mergeMap((taskEvents) =>
          taskEvents.pipe(
            switchMap(({task, definition}) => {
              const request = task
                ? this.taskService.refreshTask(task)
                : this.taskService.fetchProjectTask(project, definition.id);
              return request.pipe(
                catchError((error) => {
                  console.error('Failed to refresh task after project event', error);
                  return EMPTY;
                }),
              );
            }),
          ),
        ),
      )
      .subscribe();
  }
}
