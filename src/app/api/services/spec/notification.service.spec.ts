import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {Subject} from 'rxjs';
import {AuthenticationService} from '../authentication.service';
import {CableService} from '../cable.service';
import {NotificationCableEvent, NotificationService} from '../notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let httpMock: HttpTestingController;
  let afterAuthCallback: ((result: boolean) => void) | undefined;
  let authenticated: boolean;
  let notificationEvents: Subject<NotificationCableEvent>;
  let connectionChange: ((connected: boolean) => void) | undefined;

  beforeEach(() => {
    afterAuthCallback = undefined;
    authenticated = false;
    notificationEvents = new Subject();
    connectionChange = undefined;
    TestBed.configureTestingModule({
      providers: [
        NotificationService,
        {
          provide: AuthenticationService,
          useValue: {
            isAuthenticated: vi.fn(() => authenticated),
            afterAuthCall: vi.fn((callback: (result: boolean) => void) => {
              afterAuthCallback = callback;
            }),
          },
        },
        {
          provide: CableService,
          useValue: {
            channelEvents: vi.fn(
              (
                _identifier: object,
                _toEvent: unknown,
                _onReconnect: NotificationCableEvent | undefined,
                onConnectionChange: (connected: boolean) => void,
              ) => {
                connectionChange = onConnectionChange;
                return notificationEvents;
              },
            ),
          },
        },
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(NotificationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    service.ngOnDestroy();
    httpMock.verify();
  });

  it('maps grouped notification responses', () => {
    let summary: string;

    service.getNotifications({state: 'unread'}).subscribe((page) => {
      summary = page.items[0].summary;
      expect(page.unreadCount).toBe(1);
      expect(page.items[0].projectId).toBe(42);
      expect(page.items[0].task?.projectId).toBe(42);
      expect(page.items[0].destination).toEqual({type: 'unit_inbox', unitId: 3});
      expect(page.items[0].latestAt).toBeInstanceOf(Date);
      expect(page.items[0].messageSubject).toBe('Important update');
      expect(page.items[0].messageBody).toBe('Full message');
      expect(page.items[0].weeklySummary?.receivedComments).toBe(3);
      expect(page.items[0].weeklySummary?.topTasks[0].reasonLabel).toBe('Due soon');
      expect(page.items[0].weeklySummary?.topTasks[0].status).toBe('fix_and_resubmit');
      expect(page.unreadCountsByUnit).toEqual({3: 1});
    });

    const request = httpMock.expectOne(
      (candidate) =>
        candidate.url.endsWith('/api/notifications') && candidate.params.get('state') === 'unread',
    );
    expect(request.request.params.get('page')).toBe('1');
    expect(request.request.params.get('per_page')).toBe('25');
    request.flush({
      groups: [
        {
          key: 'unread:task:9',
          notification_ids: [1, 2],
          tutor_note_notification_ids: [],
          unit: {id: 3, code: 'FIT1045', name: 'Programming'},
          project_id: 42,
          task: {
            id: 9,
            project_id: 42,
            task_definition_id: 7,
            abbreviation: 'P4',
            name: 'Loops',
            staff_view: false,
          },
          destination: {type: 'unit_inbox', unit_id: 3},
          counts: {new_task_comment: 2},
          event_count: 2,
          severity: 'normal',
          read: false,
          latest_at: '2026-07-29T09:00:00Z',
          tutor_note_ids: [],
          message_subject: 'Important update',
          message_body: 'Full message',
          weekly_summary: {
            audience: 'student',
            week_start: '2026-07-20T07:00:00Z',
            week_end: '2026-07-27T07:00:00Z',
            unit_comments: 8,
            unit_task_activity: 12,
            sent_comments: 2,
            received_comments: 3,
            task_activity: 4,
            student_task_activity: 3,
            tutor_allocated: true,
            top_tasks: [
              {
                abbreviation: 'P5',
                name: 'Arrays',
                reason: 'soon',
                reason_label: 'Due soon',
                status: 'fix_and_resubmit',
              },
            ],
          },
          summary: 'P4 — 2 new comments',
        },
      ],
      page: 1,
      per_page: 25,
      total: 1,
      unread_count: 1,
      unread_counts_by_unit: {'3': 1},
    });

    expect(summary).toBe('P4 — 2 new comments');
  });

  it('marks only the supplied notification ids as read', () => {
    vi.useFakeTimers();
    service.markRead([1, 2]).subscribe();

    const request = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/read'),
    );
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({notification_ids: [1, 2]});
    request.flush({count: 2});
    vi.advanceTimersByTime(1_000);

    const countRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    countRequest.flush({count: 0});
    vi.useRealTimers();
  });

  it('waits for authentication, then refetches the unread count only when pinged', () => {
    vi.useFakeTimers();
    let latestCount = 0;
    let latestCountsByUnit: Record<number, number> = {};
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });
    const unitSubscription = service.unreadCountsByUnit$.subscribe((counts) => {
      latestCountsByUnit = counts;
    });

    service.startCountUpdates();
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));

    afterAuthCallback?.(true);

    const initialRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    initialRequest.flush({count: 4, unread_counts_by_unit: {'3': 2, '7': 2}});
    expect(latestCount).toBe(4);
    expect(latestCountsByUnit).toEqual({3: 2, 7: 2});

    connectionChange?.(true);
    vi.advanceTimersByTime(1_000);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 4, unread_counts_by_unit: {'3': 2, '7': 2}});

    // No polling while the channel is confirmed
    vi.advanceTimersByTime(10 * 60_000);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));

    // A burst of pings collapses into one request
    notificationEvents.next('unread_count_changed');
    notificationEvents.next('unread_count_changed');
    vi.advanceTimersByTime(1_000);
    const pingedRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    pingedRequest.flush({count: 6});
    expect(latestCount).toBe(6);

    service.stopCountUpdates();
    notificationEvents.next('unread_count_changed');
    vi.advanceTimersByTime(1_000);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));

    subscription.unsubscribe();
    unitSubscription.unsubscribe();
    vi.useRealTimers();
  });

  it('routes tutorial updates through the existing channel without refreshing stored counts', () => {
    vi.useFakeTimers();
    authenticated = true;
    const refresh = vi.fn();
    const subscription = service.tutorialRemindersChanged$.subscribe(refresh);
    service.startCountUpdates();
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 1});
    const channelEvents = TestBed.inject(CableService).channelEvents;
    expect(channelEvents).toHaveBeenCalledOnce();
    expect(channelEvents).toHaveBeenCalledWith(
      {channel: 'NotificationChannel'},
      expect.any(Function),
      'tutorial_reminders_changed',
      expect.any(Function),
    );
    notificationEvents.next('tutorial_reminders_changed');
    expect(refresh).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1_000);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));
    notificationEvents.next('unread_count_changed');
    expect(refresh).toHaveBeenCalledOnce();
    subscription.unsubscribe();
    service.stopCountUpdates();
    vi.useRealTimers();
  });

  it('keeps the newer count when the initial request finishes after a socket refresh', () => {
    vi.useFakeTimers();
    authenticated = true;
    let latestCount = 0;
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });

    service.startCountUpdates();
    const initialRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );

    connectionChange?.(true);
    vi.advanceTimersByTime(1_000);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 5});
    initialRequest.flush({count: 4});

    expect(latestCount).toBe(5);
    service.stopCountUpdates();
    subscription.unsubscribe();
    vi.useRealTimers();
  });

  it('keeps the newer count when an older notification page finishes last', () => {
    let latestCount = 0;
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });

    service.getNotifications().subscribe();
    const pageRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/api/notifications'),
    );

    authenticated = true;
    service.startCountUpdates();
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 5});
    pageRequest.flush({
      groups: [],
      page: 1,
      per_page: 25,
      total: 0,
      unread_count: 4,
      unread_counts_by_unit: {},
    });

    expect(latestCount).toBe(5);
    service.stopCountUpdates();
    subscription.unsubscribe();
  });

  it('refetches the unread count after the socket reconnects', () => {
    vi.useFakeTimers();
    authenticated = true;
    let latestCount = 0;
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });

    service.startCountUpdates();
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 1});
    expect(latestCount).toBe(1);

    connectionChange?.(true);
    vi.advanceTimersByTime(1_000);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 2});
    expect(latestCount).toBe(2);

    service.stopCountUpdates();
    subscription.unsubscribe();
    vi.useRealTimers();
  });

  it('polls only while the notification channel is unavailable', () => {
    vi.useFakeTimers();
    authenticated = true;
    let latestCount = 0;
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });
    service.startCountUpdates();
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 1});

    vi.advanceTimersByTime(5 * 60_000);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 2});

    connectionChange?.(true);
    vi.advanceTimersByTime(1_000);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 2});
    vi.advanceTimersByTime(10 * 60_000);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));

    connectionChange?.(false);
    vi.advanceTimersByTime(5 * 60_000);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 3});
    expect(latestCount).toBe(3);

    service.stopCountUpdates();
    subscription.unsubscribe();
    vi.useRealTimers();
  });

  it('skips fallback polls while hidden and refreshes when visible again', () => {
    vi.useFakeTimers();
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    authenticated = true;
    let latestCount = 0;
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });
    service.startCountUpdates();
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 1});

    hidden.mockReturnValue(true);
    vi.advanceTimersByTime(10 * 60_000);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));
    expect(latestCount).toBe(1);

    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 2});
    expect(latestCount).toBe(2);

    service.stopCountUpdates();
    subscription.unsubscribe();
    hidden.mockRestore();
    vi.useRealTimers();
  });

  it('does not start another fallback request while one is pending', () => {
    vi.useFakeTimers();
    authenticated = true;
    let latestCount = 0;
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });
    service.startCountUpdates();
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 1});

    vi.advanceTimersByTime(5 * 60_000);
    const pending = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    vi.advanceTimersByTime(5 * 60_000);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));
    expect(latestCount).toBe(1);

    pending.flush({count: 2});
    vi.advanceTimersByTime(5 * 60_000);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 3});
    expect(latestCount).toBe(3);

    service.stopCountUpdates();
    subscription.unsubscribe();
    vi.useRealTimers();
  });

  it('does not fetch when authentication fails', () => {
    service.startCountUpdates();

    afterAuthCallback?.(false);

    expect(
      httpMock.match((candidate) => candidate.url.endsWith('/notifications/unread_count')),
    ).toHaveLength(0);
  });

  it('does not fetch after updates have been stopped during authentication', () => {
    service.startCountUpdates();
    service.stopCountUpdates();

    afterAuthCallback?.(true);

    expect(
      httpMock.match((candidate) => candidate.url.endsWith('/notifications/unread_count')),
    ).toHaveLength(0);
  });

  it('fetches immediately when the user is already authenticated', () => {
    vi.useFakeTimers();
    authenticated = true;

    service.startCountUpdates();
    vi.advanceTimersByTime(0);

    const request = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    expect(request.request.method).toBe('GET');
    request.flush({count: 5});

    service.stopCountUpdates();
    vi.useRealTimers();
  });

  it('fetches after sign in when an earlier wait was abandoned', () => {
    vi.useFakeTimers();

    // The header is briefly shown while signing in, and its wait is dropped when
    // the failed refresh token login signs the anonymous user out.
    service.startCountUpdates();
    service.stopCountUpdates();
    afterAuthCallback = undefined;

    // Signing in shows the header again - this time with an authenticated user.
    authenticated = true;
    service.startCountUpdates();
    vi.advanceTimersByTime(0);

    const request = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    expect(request.request.method).toBe('GET');
    request.flush({count: 7});

    service.stopCountUpdates();
    vi.useRealTimers();
  });

  it('keeps a newer consumer when an older one stops during authentication', () => {
    vi.useFakeTimers();
    service.startCountUpdates();
    service.startCountUpdates();
    service.stopCountUpdates();

    afterAuthCallback?.(true);
    vi.advanceTimersByTime(0);

    const request = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    expect(request.request.method).toBe('GET');
    request.flush({count: 3});
    vi.useRealTimers();
  });
});
