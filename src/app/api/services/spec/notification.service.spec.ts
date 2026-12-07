import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {provideHttpClient, withInterceptorsFromDi, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {AuthenticationService} from '../authentication.service';
import {NotificationService} from '../notification.service';

describe('NotificationService', () => {
  let service: NotificationService;
  let httpMock: HttpTestingController;
  let afterAuthCallback: ((result: boolean) => void) | undefined;
  let authenticated: boolean;

  beforeEach(() => {
    afterAuthCallback = undefined;
    authenticated = false;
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

  it('waits for authentication before polling the grouped unread count', () => {
    vi.useFakeTimers();
    let latestCount = 0;
    let latestCountsByUnit: Record<number, number> = {};
    const subscription = service.unreadCount$.subscribe((count) => {
      latestCount = count;
    });
    const unitSubscription = service.unreadCountsByUnit$.subscribe((counts) => {
      latestCountsByUnit = counts;
    });

    service.startCountPolling();
    vi.advanceTimersByTime(0);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));

    afterAuthCallback?.(true);
    vi.advanceTimersByTime(0);

    const initialRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    initialRequest.flush({count: 4, unread_counts_by_unit: {'3': 2, '7': 2}});
    expect(latestCount).toBe(4);
    expect(latestCountsByUnit).toEqual({3: 2, 7: 2});

    vi.advanceTimersByTime(5 * 60_000);
    const nextRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    nextRequest.flush({count: 2});
    expect(latestCount).toBe(2);

    service.stopCountPolling();
    vi.advanceTimersByTime(5 * 60_000);
    httpMock.expectNone((candidate) => candidate.url.endsWith('/notifications/unread_count'));

    subscription.unsubscribe();
    unitSubscription.unsubscribe();
    vi.useRealTimers();
  });

  it('pauses polling while the tab is hidden', () => {
    vi.useFakeTimers();
    authenticated = true;
    let visibility: DocumentVisibilityState = 'visible';
    const visibilitySpy = vi
      .spyOn(document, 'visibilityState', 'get')
      .mockImplementation(() => visibility);

    service.startCountPolling();
    vi.advanceTimersByTime(0);
    httpMock
      .expectOne((candidate) => candidate.url.endsWith('/notifications/unread_count'))
      .flush({count: 1});

    visibility = 'hidden';
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(10 * 60_000);
    expect(
      httpMock.match((candidate) => candidate.url.endsWith('/notifications/unread_count')),
    ).toHaveLength(0);

    visibility = 'visible';
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(0);
    const resumedRequest = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    expect(resumedRequest.request.method).toBe('GET');
    resumedRequest.flush({count: 2});

    service.stopCountPolling();
    visibilitySpy.mockRestore();
    vi.useRealTimers();
  });

  it('does not start polling when authentication fails', () => {
    service.startCountPolling();

    afterAuthCallback?.(false);

    expect(
      httpMock.match((candidate) => candidate.url.endsWith('/notifications/unread_count')),
    ).toHaveLength(0);
  });

  it('does not start delayed polling after polling has been stopped', () => {
    service.startCountPolling();
    service.stopCountPolling();

    afterAuthCallback?.(true);

    expect(
      httpMock.match((candidate) => candidate.url.endsWith('/notifications/unread_count')),
    ).toHaveLength(0);
  });

  it('polls immediately when the user is already authenticated', () => {
    vi.useFakeTimers();
    authenticated = true;

    service.startCountPolling();
    vi.advanceTimersByTime(0);

    const request = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    expect(request.request.method).toBe('GET');
    request.flush({count: 5});

    service.stopCountPolling();
    vi.useRealTimers();
  });

  it('polls after sign in when an earlier wait was abandoned', () => {
    vi.useFakeTimers();

    // The header is briefly shown while signing in, and its wait is dropped when
    // the failed refresh token login signs the anonymous user out.
    service.startCountPolling();
    service.stopCountPolling();
    afterAuthCallback = undefined;

    // Signing in shows the header again - this time with an authenticated user.
    authenticated = true;
    service.startCountPolling();
    vi.advanceTimersByTime(0);

    const request = httpMock.expectOne((candidate) =>
      candidate.url.endsWith('/notifications/unread_count'),
    );
    expect(request.request.method).toBe('GET');
    request.flush({count: 7});

    service.stopCountPolling();
    vi.useRealTimers();
  });

  it('keeps a newer polling request when an older consumer stops during authentication', () => {
    vi.useFakeTimers();
    service.startCountPolling();
    service.startCountPolling();
    service.stopCountPolling();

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
