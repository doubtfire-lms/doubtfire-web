import {HttpClient, HttpParams} from '@angular/common/http';
import {Injectable, OnDestroy} from '@angular/core';
import {
  BehaviorSubject,
  EMPTY,
  Observable,
  Subject,
  Subscription,
  catchError,
  debounceTime,
  defer,
  exhaustMap,
  filter,
  fromEvent,
  map,
  merge,
  switchMap,
  tap,
  timer,
} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {
  NotificationGroup,
  NotificationKind,
  NotificationPage,
  NotificationQuery,
  TutorialReminderResponse,
  WeeklySummary,
  WeeklySummaryTask,
  WeeklySummaryTutorialStream,
} from '../models/notification';
import {AuthenticationService} from './authentication.service';
import {CableService} from './cable.service';
import {PaginatedResourceService} from './paginated-resource.service';

export type NotificationCableEvent = 'unread_count_changed' | 'tutorial_reminders_changed';

interface NotificationCountResponse {
  count: number;
  unread_counts_by_unit?: Record<string, number>;
}

// Collapses a burst of pings, e.g. a deadline job creating several notifications at once
const REFRESH_DEBOUNCE_MS = 1_000;
const FALLBACK_POLL_INTERVAL_MS = 5 * 60_000;

@Injectable()
export class NotificationService implements OnDestroy {
  private readonly unreadCountSubject: BehaviorSubject<number> = new BehaviorSubject(0);
  private readonly unreadCountsByUnitSubject: BehaviorSubject<Record<number, number>> =
    new BehaviorSubject<Record<number, number>>({});
  private countSubscription?: Subscription;
  private fallbackCountSubscription?: Subscription;
  private countConsumers = 0;
  private waitingForAuthentication = false;
  private readonly refreshRequests: Subject<void> = new Subject();
  private readonly reminderChanges: Subject<void> = new Subject();
  private readonly refreshSubscription: Subscription;
  private nextCountRequestId = 0;
  private lastAppliedCountRequestId = 0;

  public readonly unreadCount$ = this.unreadCountSubject.asObservable();
  public readonly tutorialRemindersChanged$ = this.reminderChanges.asObservable();
  public readonly unreadCountsByUnit$ = this.unreadCountsByUnitSubject.asObservable();

  constructor(
    private httpClient: HttpClient,
    private authenticationService: AuthenticationService,
    private cable: CableService,
    private readonly paginatedResources: PaginatedResourceService,
  ) {
    this.refreshSubscription = this.refreshRequests
      .pipe(
        debounceTime(REFRESH_DEBOUNCE_MS),
        switchMap(() => this.fetchUnreadCount()),
      )
      .subscribe();
  }

  public startCountUpdates(): void {
    this.countConsumers += 1;
    if (this.countSubscription) {
      return;
    }

    // The dropdown is created once the header is shown after sign in, so the user
    // is usually already authenticated and we can fetch the count straight away.
    if (this.authenticationService.isAuthenticated()) {
      this.waitingForAuthentication = false;
      this.beginCountUpdates();
      return;
    }

    if (this.waitingForAuthentication) {
      return;
    }

    this.waitingForAuthentication = true;
    this.authenticationService.afterAuthCall((result) => {
      this.waitingForAuthentication = false;
      if (result && this.countConsumers > 0 && !this.countSubscription) {
        this.beginCountUpdates();
      }
    });
  }

  // Poll until the notification channel confirms, and resume if it disconnects.
  private beginCountUpdates(): void {
    this.startFallbackPolling();
    this.countSubscription = merge(
      this.fetchUnreadCount(),
      this.notificationEvents().pipe(
        tap((event) => {
          if (event === 'tutorial_reminders_changed') {
            this.reminderChanges.next();
          } else {
            this.refreshUnreadCount();
          }
        }),
      ),
    ).subscribe();
  }

  // The connection callback refreshes counts. Replay a reminder refresh on reconnect.
  private notificationEvents(): Observable<NotificationCableEvent> {
    return this.cable.channelEvents(
      {channel: 'NotificationChannel'},
      (data: {event: NotificationCableEvent}) => data.event,
      'tutorial_reminders_changed',
      (connected) => {
        if (connected) {
          this.stopFallbackPolling();
          this.refreshUnreadCount();
        } else if (this.countConsumers > 0) {
          this.startFallbackPolling();
        }
      },
    );
  }

  private startFallbackPolling(): void {
    if (this.fallbackCountSubscription) {
      return;
    }
    this.fallbackCountSubscription = merge(
      timer(FALLBACK_POLL_INTERVAL_MS, FALLBACK_POLL_INTERVAL_MS),
      fromEvent(document, 'visibilitychange'),
    )
      .pipe(
        filter(() => !document.hidden),
        exhaustMap(() => this.fetchUnreadCount()),
      )
      .subscribe();
  }

  private stopFallbackPolling(): void {
    this.fallbackCountSubscription?.unsubscribe();
    this.fallbackCountSubscription = undefined;
  }

  private fetchUnreadCount(): Observable<NotificationCountResponse> {
    return defer(() => {
      const requestId = ++this.nextCountRequestId;
      return this.httpClient
        .get<NotificationCountResponse>(`${API_URL}/notifications/unread_count`)
        .pipe(
          tap((response) =>
            this.updateUnreadCounts(
              requestId,
              response.count,
              response.unread_counts_by_unit
                ? this.mapUnreadCountsByUnit(response.unread_counts_by_unit)
                : undefined,
            ),
          ),
          catchError(() => EMPTY),
        );
    });
  }

  public stopCountUpdates(): void {
    this.countConsumers = Math.max(0, this.countConsumers - 1);
    if (this.countConsumers > 0) {
      return;
    }

    this.countSubscription?.unsubscribe();
    this.countSubscription = undefined;
    this.stopFallbackPolling();
    // Any pending wait belongs to a sign in attempt that is no longer relevant -
    // the authentication service replaces its completion subject on sign out, so
    // the pending callback may never run.
    this.waitingForAuthentication = false;
  }

  public refreshUnreadCount(): void {
    this.refreshRequests.next();
  }

  public getNotifications(query: NotificationQuery = {}): Observable<NotificationPage> {
    let params = new HttpParams().set('state', query.state ?? 'all');

    if (query.unitId) {
      params = params.set('unit_id', query.unitId);
    }
    if (query.query) {
      params = params.set('query', query.query);
    }
    for (const kind of query.kinds ?? []) {
      params = params.append('kinds[]', kind);
    }

    const page$ = this.paginatedResources.getPage<
      NotificationGroup,
      {unreadCount: number; unreadCountsByUnit: Record<number, number>}
    >(`${API_URL}/notifications`, query, {
      params,
      itemsKey: 'groups',
      mapItem: (json) => this.mapGroup(json as Record<string, unknown>),
      mapMetadata: (response) => ({
        unreadCount: response['unread_count'] as number,
        unreadCountsByUnit: this.mapUnreadCountsByUnit(
          response['unread_counts_by_unit'] as Record<string, number>,
        ),
      }),
    });

    return defer(() => {
      const requestId = ++this.nextCountRequestId;
      return page$.pipe(
        tap((page) =>
          this.updateUnreadCounts(requestId, page.unreadCount, page.unreadCountsByUnit),
        ),
      );
    });
  }

  public getTutorialReminders(
    readKeys: string[],
    projectId?: number,
  ): Observable<TutorialReminderResponse> {
    // Keep session-only read keys out of request URLs and the notification ledger.
    return this.httpClient.post<TutorialReminderResponse>(
      `${API_URL}/notifications/tutorial_reminders`,
      {read_keys: readKeys, project_id: projectId},
    );
  }

  public getStaffWeeklySummary(
    unitId: number,
    unitRoleId: number,
  ): Observable<WeeklySummary | null> {
    return this.httpClient
      .get<{weekly_summary: Record<string, unknown> | null}>(
        `${API_URL}/units/${unitId}/staff/${unitRoleId}/weekly_summary`,
      )
      .pipe(map(({weekly_summary}) => this.mapWeeklySummary(weekly_summary ?? undefined) ?? null));
  }

  public markRead(notificationIds: number[]): Observable<{count: number}> {
    return this.httpClient
      .put<{count: number}>(`${API_URL}/notifications/read`, {
        notification_ids: notificationIds,
      })
      .pipe(tap(() => this.refreshUnreadCount()));
  }

  public markAllRead(unitId?: number): Observable<{count: number}> {
    return this.httpClient
      .put<{count: number}>(`${API_URL}/notifications/read_all`, {
        unit_id: unitId,
      })
      .pipe(tap(() => this.refreshUnreadCount()));
  }

  public ngOnDestroy(): void {
    this.refreshSubscription.unsubscribe();
    this.stopCountUpdates();
  }

  private updateUnreadCounts(
    requestId: number,
    count: number,
    countsByUnit?: Record<number, number>,
  ): void {
    // The initial load, fallback poll, socket refresh, and list page can overlap.
    if (requestId < this.lastAppliedCountRequestId) {
      return;
    }
    this.lastAppliedCountRequestId = requestId;
    this.unreadCountSubject.next(count);
    if (countsByUnit) {
      this.unreadCountsByUnitSubject.next(countsByUnit);
    }
  }

  private mapUnreadCountsByUnit(counts: Record<string, number>): Record<number, number> {
    return Object.fromEntries(
      Object.entries(counts ?? {}).map(([unitId, count]) => [Number(unitId), count]),
    );
  }

  private mapGroup(data: Record<string, unknown>): NotificationGroup {
    const task = data['task'] as Record<string, unknown> | null;
    const unit = data['unit'] as Record<string, unknown>;
    const destination = data['destination'] as Record<string, unknown> | null;

    return {
      key: data['key'] as string,
      notificationIds: data['notification_ids'] as number[],
      tutorNoteNotificationIds: data['tutor_note_notification_ids'] as number[],
      unit: {
        id: unit['id'] as number,
        code: unit['code'] as string,
        name: unit['name'] as string,
      },
      projectId: data['project_id'] as number | undefined,
      task: task
        ? {
            id: task['id'] as number,
            projectId: task['project_id'] as number,
            taskDefinitionId: task['task_definition_id'] as number,
            abbreviation: task['abbreviation'] as string,
            name: task['name'] as string,
            staffView: task['staff_view'] as boolean,
            studentName: task['student_name'] as string | undefined,
          }
        : undefined,
      destination: destination
        ? {
            type: destination['type'] as 'unit_inbox',
            unitId: destination['unit_id'] as number,
          }
        : undefined,
      counts: data['counts'] as Partial<Record<NotificationKind, number>>,
      eventCount: data['event_count'] as number,
      latestStatus: data['latest_status'] as NotificationGroup['latestStatus'],
      severity: data['severity'] as NotificationGroup['severity'],
      read: data['read'] as boolean,
      readAt: data['read_at'] ? new Date(data['read_at'] as string) : undefined,
      latestAt: new Date(data['latest_at'] as string),
      tutorNoteIds: data['tutor_note_ids'] as number[],
      tutorNoteUnitRoleId: data['tutor_note_unit_role_id'] as number | undefined,
      tutorNoteOnTaskTutor: data['tutor_note_on_task_tutor'] as boolean,
      overseerAssessmentId: data['overseer_assessment_id'] as number | undefined,
      messageSubject: data['message_subject'] as string | undefined,
      messageBody: data['message_body'] as string | undefined,
      weeklySummary: this.mapWeeklySummary(
        data['weekly_summary'] as Record<string, unknown> | undefined,
      ),
      detail: data['detail'] as string,
      summary: data['summary'] as string,
    };
  }

  private mapWeeklySummary(data?: Record<string, unknown>): WeeklySummary | undefined {
    if (!data) {
      return undefined;
    }

    return {
      audience: data['audience'] as WeeklySummary['audience'],
      weekStart: data['week_start'] as string,
      weekEnd: data['week_end'] as string,
      unitComments: data['unit_comments'] as number,
      unitTaskActivity: data['unit_task_activity'] as number,
      sentComments: data['sent_comments'] as number,
      receivedComments: data['received_comments'] as number,
      taskActivity: data['task_activity'] as number | undefined,
      studentTaskActivity: data['student_task_activity'] as number,
      tutorAllocated: data['tutor_allocated'] as boolean | undefined,
      didRevertToPass: data['did_revert_to_pass'] as boolean | undefined,
      portfolioExists: data['portfolio_exists'] as boolean | undefined,
      topTasks: ((data['top_tasks'] as Record<string, unknown>[] | undefined) ?? []).map(
        (task) => ({
          abbreviation: task['abbreviation'] as string,
          name: task['name'] as string,
          reason: task['reason'] as string,
          reasonLabel: task['reason_label'] as string,
          status: task['status'] as WeeklySummaryTask['status'],
        }),
      ),
      hasStudents: data['has_students'] as boolean | undefined,
      isConvenor: data['is_convenor'] as boolean | undefined,
      assessedTasks: data['assessed_tasks'] as number | undefined,
      discussedTasks: data['discussed_tasks'] as number | undefined,
      awaitingFeedback: data['awaiting_feedback'] as number | undefined,
      oldestTaskDays: data['oldest_task_days'] as number | undefined,
      revertedStudents: (data['reverted_students'] as string[] | undefined) ?? [],
      revertedStudentCount: data['reverted_student_count'] as number | undefined,
      tutorialStreams: (
        (data['tutorial_streams'] as Record<string, unknown>[] | undefined) ?? []
      ).map((stream) => this.mapTutorialStream(stream)),
    };
  }

  private mapTutorialStream(data: Record<string, unknown>): WeeklySummaryTutorialStream {
    return {
      name: data['name'] as string,
      unallocatedStudents: data['unallocated_students'] as number,
      tutors: ((data['tutors'] as Record<string, unknown>[] | undefined) ?? []).map((tutor) => ({
        tutorName: tutor['tutor_name'] as string,
        students: tutor['students'] as number,
        totalAssessments: tutor['total_assessments'] as number,
        weeklyAssessments: tutor['weekly_assessments'] as number,
        totalComments: tutor['total_comments'] as number,
        weeklyComments: tutor['weekly_comments'] as number,
        awaitingFeedback: tutor['awaiting_feedback'] as number,
        oldestTaskDays: tutor['oldest_task_days'] as number,
        totalDiscussions: tutor['total_discussions'] as number,
        weeklyDiscussions: tutor['weekly_discussions'] as number,
      })),
    };
  }
}
