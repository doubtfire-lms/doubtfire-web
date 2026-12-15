import {ChangeDetectionStrategy, Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {Subject, Subscription, combineLatest, debounceTime, distinctUntilChanged, map} from 'rxjs';
import {
  NotificationGroup,
  NotificationQuery,
  NotificationState,
  NotificationUnit,
} from 'src/app/api/models/notification';
import {Task} from 'src/app/api/models/task';
import {isUnitRunning} from 'src/app/api/models/unit';
import {NotificationService} from 'src/app/api/services/notification.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {PagedList} from 'src/app/common/services/paged-list';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {NotificationActionsService} from './notification-actions.service';

@Component({
  selector: 'f-notifications',
  templateUrl: './notifications.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class NotificationsComponent implements OnInit, OnDestroy {
  public readonly notificationsPage: PagedList<NotificationGroup, NotificationQuery>;
  public units: (NotificationUnit & {running: boolean; withdrawn: boolean})[] = [];
  public showPastUnits = false;
  public state: NotificationState = 'all';
  public selectedUnitId: number | 'all' = 'all';
  public search = '';
  public unreadCount = 0;
  public unreadCountsByUnit: Record<number, number> = {};
  public expandedNotificationId?: number;
  public readonly tutorProgressColumns = [
    'tutor',
    'students',
    'assessments',
    'comments',
    'awaiting',
    'discussed',
  ];

  private readonly subscriptions: Subscription[] = [];
  private readonly searchChanges: Subject<string> = new Subject();
  private focusTasksByProject: Map<number, Map<string, Task>> = new Map();

  constructor(
    private notificationService: NotificationService,
    private notificationActions: NotificationActionsService,
    private globalState: GlobalStateService,
    private alerts: AlertService,
    private route: ActivatedRoute,
  ) {
    this.notificationsPage = new PagedList(
      (query) => this.notificationService.getNotifications(query),
      {state: 'all', unitId: undefined, query: '', page: 1, perPage: 25},
      () => this.alerts.error('Unable to load notifications', 5000),
      (page) => {
        const expandedGroup = page.items.find((group) => this.isExpanded(group));
        if (expandedGroup) {
          this.markRead(expandedGroup);
        }
      },
    );
  }

  public ngOnInit(): void {
    this.notificationService.startCountUpdates();
    this.subscriptions.push(
      this.notificationService.unreadCount$.subscribe((count) => {
        this.unreadCount = count;
      }),
      this.notificationService.unreadCountsByUnit$.subscribe((counts) => {
        this.unreadCountsByUnit = counts;
      }),
      this.searchChanges
        .pipe(
          debounceTime(400),
          map((query) => query.trim()),
          distinctUntilChanged(),
        )
        .subscribe(() => this.applyFilters()),
    );

    const expandedId = Number(this.route.snapshot.queryParamMap.get('expanded'));
    if (Number.isInteger(expandedId) && expandedId > 0) {
      this.expandedNotificationId = expandedId;
      // The dropdown marks the email read before navigating here, so include
      // recently read notifications while resolving the expanded message.
      this.state = 'all';
    }
    this.loadNotifications();

    this.subscriptions.push(
      combineLatest([
        this.globalState.unitRolesSubject,
        this.globalState.projectsSubject,
      ]).subscribe(([unitRoles, projects]) => {
        this.focusTasksByProject = new Map(
          (projects ?? []).map((project) => [
            project.id,
            new Map(
              (project.tasks ?? []).map((task) => [task.definition.abbreviation, task] as const),
            ),
          ]),
        );

        const units: Map<number, NotificationUnit & {running: boolean; withdrawn: boolean}> =
          new Map();
        // Teaching a unit outranks a withdrawn enrolment in it.
        for (const [unit, withdrawn] of [
          ...(unitRoles ?? []).map((unitRole) => [unitRole.unit, false] as const),
          ...(projects ?? []).map((project) => [project.unit, project.enrolled === false] as const),
        ]) {
          if (unit && !units.has(unit.id)) {
            units.set(unit.id, {
              id: unit.id,
              code: unit.code,
              name: unit.name,
              running: isUnitRunning(unit) && !withdrawn,
              withdrawn,
            });
          }
        }

        this.units = [...units.values()].sort((a, b) => a.code.localeCompare(b.code));
      }),
    );
  }

  public ngOnDestroy(): void {
    this.notificationsPage.destroy();
    for (const subscription of this.subscriptions) {
      subscription.unsubscribe();
    }
    this.notificationService.stopCountUpdates();
  }

  public loadNotifications(): void {
    this.notificationsPage.reload();
  }

  public searchChanged(query: string): void {
    this.searchChanges.next(query);
  }

  public stateChanged(state: NotificationState): void {
    this.state = state;
    this.applyFilters();
  }

  public unitChanged(unitId: number | 'all' | undefined): void {
    this.selectedUnitId = unitId ?? 'all';
    this.applyFilters();
  }

  /** Past and withdrawn units stay hidden unless asked for or selected. Past units with unread notifications still show. */
  public get visibleUnits(): NotificationUnit[] {
    if (this.showPastUnits) {
      return this.units;
    }
    return this.units.filter(
      (unit) =>
        unit.running ||
        unit.id === this.selectedUnitId ||
        (!unit.withdrawn && this.unreadCountForUnit(unit.id) > 0),
    );
  }

  public get hasPastUnits(): boolean {
    return this.units.some((unit) => !unit.running);
  }

  public unreadCountForUnit(unitId: number): number {
    return this.unreadCountsByUnit[unitId] ?? 0;
  }

  public focusTask(projectId: number | undefined, abbreviation: string): Task | undefined {
    return projectId ? this.focusTasksByProject.get(projectId)?.get(abbreviation) : undefined;
  }

  public applyFilters(): void {
    this.notificationsPage.updateQuery(
      {state: this.state, unitId: this.unitIdFilter, query: this.search.trim()},
      true,
    );
  }

  public open(group: NotificationGroup): void {
    if (group.counts?.communication_email || group.counts?.weekly_summary) {
      this.expandedNotificationId = this.isExpanded(group) ? undefined : group.notificationIds[0];
      if (this.isExpanded(group)) {
        this.markRead(group);
      }
      return;
    }

    this.notificationActions.open(group);
  }

  public isExpanded(group: NotificationGroup): boolean {
    return (
      this.expandedNotificationId !== undefined &&
      group.notificationIds.includes(this.expandedNotificationId)
    );
  }

  public markAllRead(): void {
    this.notificationService.markAllRead(this.unitIdFilter).subscribe({
      next: () => this.loadNotifications(),
      error: () => this.alerts.error('Unable to mark notifications as read', 4000),
    });
  }

  private markRead(group: NotificationGroup): void {
    if (group.read) {
      return;
    }

    this.notificationService.markRead(group.notificationIds).subscribe({
      next: () => {
        group.read = true;
        this.unreadCount = Math.max(0, this.unreadCount - 1);
      },
      error: () => this.alerts.error('Unable to mark notification as read', 4000),
    });
  }

  private get unitIdFilter(): number | undefined {
    return typeof this.selectedUnitId === 'number' ? this.selectedUnitId : undefined;
  }
}
