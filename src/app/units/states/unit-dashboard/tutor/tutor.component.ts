import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import {
  EMPTY,
  Observable,
  ReplaySubject,
  Subject,
  catchError,
  finalize,
  map,
  merge,
  of,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs';
import {
  ProjectService,
  Task,
  TaskService,
  Unit,
  UnitRole,
} from 'src/app/api/models/doubtfire-model';
import {AlertService} from 'src/app/common/services/alert.service';
import {DashboardCountCardComponent} from '../dashboard-count-card.component';
import {DashboardInboxService} from '../dashboard-inbox.service';
import {DashboardQueue} from '../dashboard-queue';
import {LatestWeeklySummaryComponent} from '../latest-weekly-summary.component';
import {WeeklyTimesheetComponent} from './weekly-timesheet.component';

type CountedQueue = DashboardQueue & {count: number | 'Unavailable' | null};

@Component({
  selector: 'f-tutor-dashboard',
  imports: [
    DashboardCountCardComponent,
    LatestWeeklySummaryComponent,
    MatIconModule,
    RouterLink,
    WeeklyTimesheetComponent,
  ],
  host: {class: 'block'},
  templateUrl: './tutor.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TutorComponent implements OnChanges, OnInit, OnDestroy {
  @Input({required: true}) unit: Unit;
  @Input({required: true}) dashboardQueues: readonly DashboardQueue[];
  @Input({required: true}) showTimesheet: boolean;

  @Input() summaryRoleId?: number;
  @Input() viewAsStaff?: UnitRole;

  private readonly context$: ReplaySubject<{
    unit: Unit;
    queues: readonly DashboardQueue[];
    viewAsUnitRoleId?: number;
  }> = new ReplaySubject(1);
  private readonly destroy$: Subject<void> = new Subject();

  public loading = true;
  public awaitingFeedbackCount: number | null = null;
  public needsHelpCount: number | null = null;
  public feedbackOverdueCount: number | null = null;
  public oldestSubmissionAgeDays: number | null = null;
  public unreadMessagesCount: number | null = null;
  public queues: CountedQueue[] = [];

  constructor(
    private projectService: ProjectService,
    private taskService: TaskService,
    private dashboardInbox: DashboardInboxService,
    private alertService: AlertService,
  ) {}

  ngOnChanges(): void {
    this.context$.next({
      unit: this.unit,
      queues: this.dashboardQueues,
      viewAsUnitRoleId: this.viewAsStaff?.id,
    });
  }

  ngOnInit(): void {
    this.context$
      .pipe(
        switchMap(({unit, queues, viewAsUnitRoleId}) => {
          this.loading = true;
          this.awaitingFeedbackCount = null;
          this.needsHelpCount = null;
          this.feedbackOverdueCount = null;
          this.oldestSubmissionAgeDays = null;
          this.unreadMessagesCount = null;
          this.queues = queues.map((queue) => ({...queue, count: null}));

          const moderation = this.queues.find((queue) => queue.path === 'moderation');
          const overflow = this.queues.find((queue) => queue.path === 'overflow');
          const moderation$ = moderation
            ? this.loadQueueCount(moderation, this.taskService.getModerationCount(unit))
            : EMPTY;

          // Only inbox and overflow tasks need the unit's student cache.
          const studentTasks$ = this.projectService.loadStudents(unit).pipe(
            switchMap(() => {
              const inbox$ = this.dashboardInbox.load(unit, true, viewAsUnitRoleId).pipe(
                tap((tasks) => this.calculateMetrics(tasks)),
                catchError(() => {
                  this.alertService.error('Error loading tutor dashboard.', 6000);
                  return EMPTY;
                }),
              );
              if (!overflow) {
                return inbox$;
              }
              const overflowCount$ = this.taskService
                .queryTasksForOverflow(unit)
                .pipe(map((tasks) => tasks.length));
              return merge(inbox$, this.loadQueueCount(overflow, overflowCount$));
            }),
            catchError(() => {
              if (overflow) {
                overflow.count = 'Unavailable';
              }
              this.alertService.error('Error loading tutor dashboard.', 6000);
              return EMPTY;
            }),
            finalize(() => (this.loading = false)),
          );
          return merge(moderation$, studentTasks$);
        }),
        takeUntil(this.destroy$),
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadQueueCount(queue: CountedQueue, count$: Observable<number>) {
    return count$.pipe(
      catchError(() => of('Unavailable' as const)),
      tap((count) => (queue.count = count)),
    );
  }

  private calculateMetrics(tasks: Task[]): void {
    const inboxTaskIds: Set<number> = new Set();
    let needsHelp = 0;
    let feedbackOverdue = 0;
    let unreadMessages = 0;
    let oldestSubmissionTime = Infinity;
    let oldestSubmissionAgeDays: number | null = null;
    const now = Date.now();

    tasks.forEach((task) => {
      inboxTaskIds.add(task.id);
      if (task.status === 'ready_for_feedback' && task.submissionDate) {
        // Match the inbox's feedback age, including teaching-break pauses.
        const ageDays = task.daysSinceSubmission(now);
        if (ageDays >= task.unit.feedbackOverflowThresholdDays) {
          feedbackOverdue++;
        }

        const submissionTime = task.submissionDate.getTime();
        if (submissionTime < oldestSubmissionTime) {
          oldestSubmissionTime = submissionTime;
          oldestSubmissionAgeDays = ageDays;
        }
      }

      if (task.status === 'need_help') {
        needsHelp++;
      }

      unreadMessages += task.numNewComments ?? 0;
    });

    this.awaitingFeedbackCount = inboxTaskIds.size;
    this.needsHelpCount = needsHelp;
    this.feedbackOverdueCount = feedbackOverdue;
    this.oldestSubmissionAgeDays = oldestSubmissionAgeDays;
    this.unreadMessagesCount = unreadMessages;
  }
}
