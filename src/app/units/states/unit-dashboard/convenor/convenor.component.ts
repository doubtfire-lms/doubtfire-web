import {AsyncPipe} from '@angular/common';
import {ChangeDetectionStrategy, Component, Input, OnChanges, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {Observable, catchError, combineLatest, map, of, startWith, switchMap} from 'rxjs';
import {ProjectService, TaskService, Unit} from 'src/app/api/models/doubtfire-model';
import {DashboardCountCardComponent} from '../dashboard-count-card.component';
import {DashboardInboxService} from '../dashboard-inbox.service';
import {LatestWeeklySummaryComponent} from '../latest-weekly-summary.component';
import {OrphanedStudentsComponent} from './orphaned-students.component';
import {TaWorkloadOverviewComponent} from './ta-workload-overview.component';
import {TaskTurnaroundComponent} from './task-turnaround.component';

type WorkloadCount = number | 'Unavailable' | null;

@Component({
  selector: 'f-convenor',
  imports: [
    AsyncPipe,
    DashboardCountCardComponent,
    LatestWeeklySummaryComponent,
    OrphanedStudentsComponent,
    RouterLink,
    TaWorkloadOverviewComponent,
    TaskTurnaroundComponent,
  ],
  host: {class: 'block'},
  styleUrl: './convenor.component.css',
  templateUrl: './convenor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConvenorComponent implements OnChanges {
  @Input({required: true}) unit: Unit;
  @Input({required: true}) canMarkOverflowTasks: boolean;
  @Input() summaryRoleId?: number;
  @Input() viewAsUnitRoleId?: number;

  private readonly projectService = inject(ProjectService);
  private readonly taskService = inject(TaskService);
  private readonly dashboardInbox = inject(DashboardInboxService);

  protected readonly queueCards = [
    {key: 'moderation', title: 'Moderation queue', icon: 'rate_review'},
    {key: 'overflow', title: 'Overflow tasks', icon: 'more_time'},
  ] as const;

  protected workload$: ReturnType<ConvenorComponent['loadWorkload']>;

  // The inbox limits "View as" to the selected staff member's students.
  protected get myStudentsOnly(): boolean {
    return this.viewAsUnitRoleId != null;
  }

  ngOnChanges(): void {
    this.workload$ = this.loadWorkload(this.unit);
  }

  private loadWorkload(unit: Unit) {
    // TaskService maps the returned tasks to projects in the unit's student cache.
    const inboxCounts$ = this.projectService.loadStudents(unit).pipe(
      switchMap((students) =>
        combineLatest({
          students: of(students),
          feedback: this.loadCount(
            this.dashboardInbox
              .load(unit, this.myStudentsOnly, this.viewAsUnitRoleId)
              .pipe(map((tasks) => new Set(tasks.map((task) => task.id)).size)),
          ),
          moderation: this.loadCount(
            this.taskService.queryTasksForMentorModeration(unit).pipe(map((tasks) => tasks.length)),
          ),
        }),
      ),
      catchError(() =>
        of({feedback: 'Unavailable', moderation: 'Unavailable', students: 'Unavailable'} as const),
      ),
      startWith({feedback: null, moderation: null, students: null} as const),
    );
    return combineLatest({
      inbox: inboxCounts$,
      overflow: this.loadCount(this.taskService.getOverflowAvailableToClaimCount(unit)),
    }).pipe(
      map(({inbox: {students, feedback, moderation}, overflow}) => ({
        students,
        counts: {feedback, moderation, overflow},
      })),
    );
  }

  private loadCount(count$: Observable<number>): Observable<WorkloadCount> {
    return count$.pipe(
      catchError(() => of('Unavailable' as const)),
      startWith(null),
    );
  }
}
