import {Injectable, Signal, computed, inject} from '@angular/core';
import {takeUntilDestroyed, toObservable, toSignal} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {
  Observable,
  Subject,
  catchError,
  defer,
  distinctUntilChanged,
  expand,
  filter,
  fromEvent,
  map,
  merge,
  of,
  startWith,
  switchMap,
  timer,
} from 'rxjs';
import {TutorialReminder, TutorialReminderResponse} from 'src/app/api/models/notification';
import {NotificationService} from 'src/app/api/services/notification.service';
import {UserService} from 'src/app/api/services/user.service';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {TutorialRoomEntryService} from './tutorial-room-entry.service';

const EMPTY_REMINDERS: TutorialReminderResponse = {
  reminders: [],
  unreadCount: 0,
  refreshAfterMs: 5 * 60_000,
};

@Injectable({providedIn: 'root'})
export class TutorialRemindersService {
  private readonly roomEntry = inject(TutorialRoomEntryService);
  private readonly notifications = inject(NotificationService);
  private readonly users = inject(UserService);
  private readonly state = inject(GlobalStateService);
  private readonly router = inject(Router);
  private readonly refreshRequested: Subject<void> = new Subject();
  private readKeys: string[] = [];

  private readonly feed = toSignal(
    merge(this.state.unitRolesSubject, this.state.projectsSubject).pipe(
      startWith(null),
      map(() => this.users.currentUser?.id),
      distinctUntilChanged(),
      switchMap((userId) => {
        this.readKeys = this.readOccurrences(userId);
        return userId ? this.watch().pipe(startWith(EMPTY_REMINDERS)) : of(EMPTY_REMINDERS);
      }),
    ),
    {initialValue: EMPTY_REMINDERS},
  );

  readonly rooms = computed(() => this.feed().reminders);
  readonly unread = computed(() => this.feed().unreadCount);

  constructor() {
    this.roomEntry.joined.pipe(takeUntilDestroyed()).subscribe((tutorial) => {
      const room = this.rooms().find(
        (item) =>
          item.destination.type === 'tutorial_session' &&
          item.tutorial.id === tutorial.id &&
          item.tutorial.startAt === tutorial.startAt,
      );
      if (room) {
        this.markRead([room]);
      }
    });
  }

  bannerRooms(
    unitId: Signal<number>,
    projectId: Signal<number>,
    studentId: Signal<number>,
  ): Signal<TutorialReminder[]> {
    // A preview never contributes to the signed-in user's notification badge.
    const previewId = computed(() =>
      studentId() && studentId() !== this.users.currentUser?.id ? projectId() : null,
    );
    const preview = toSignal(
      toObservable(previewId).pipe(
        switchMap((id) =>
          id
            ? this.watch(id).pipe(
                map((response) => response.reminders),
                startWith([]),
              )
            : of([]),
        ),
      ),
      {initialValue: []},
    );

    return computed(() => {
      const rooms = previewId() ? preview() : this.rooms();
      return rooms.filter(({tutorial}) =>
        projectId()
          ? tutorial.projectId === projectId()
          : !tutorial.projectId && tutorial.unitId === unitId(),
      );
    });
  }

  private watch(projectId?: number): Observable<TutorialReminderResponse> {
    const visibility = fromEvent(document, 'visibilitychange');
    const changes = projectId
      ? visibility
      : merge(visibility, this.refreshRequested, this.notifications.tutorialRemindersChanged$);
    const request = defer(() =>
      this.notifications.getTutorialReminders(projectId ? [] : this.readKeys, projectId),
    ).pipe(catchError(() => of(EMPTY_REMINDERS)));

    return changes.pipe(
      startWith(null),
      filter(() => !document.hidden),
      switchMap(() =>
        request.pipe(
          expand(({refreshAfterMs}) =>
            timer(refreshAfterMs).pipe(
              filter(() => !document.hidden),
              switchMap(() => request),
            ),
          ),
        ),
      ),
    );
  }

  isJoining(room: TutorialReminder): boolean {
    return room.destination.type === 'tutorial_session' && this.roomEntry.joining();
  }

  open(room: TutorialReminder): void {
    if (room.destination.type === 'project_tutorials') {
      this.markRead([room]);
      const path = `${room.destination.path}/${room.tutorial.id}/room`;
      if (room.allocationChange && this.router.url.split(/[?#]/)[0] === path) {
        this.router.navigateByUrl(`${path}?allocationChange=${room.allocationChange.id}`, {
          replaceUrl: true,
        });
      } else {
        this.router.navigateByUrl(path);
      }
    } else {
      this.roomEntry.enterRoom(room.tutorial);
    }
  }

  private readOccurrences(userId: number): string[] {
    try {
      return sessionStorage.getItem(`tutorial-reminders:${userId}`)?.split('|') ?? [];
    } catch {
      return [];
    }
  }

  markRead(rooms = this.rooms()): void {
    const keys = rooms.map((room) => room.key);
    if (!keys.length) {
      return;
    }
    this.readKeys = [...new Set([...this.readKeys, ...keys])].slice(-50);
    try {
      sessionStorage.setItem(
        `tutorial-reminders:${this.users.currentUser.id}`,
        this.readKeys.join('|'),
      );
    } catch {
      // Keep the in-memory read state if browser storage is unavailable.
    }
    this.refresh();
  }

  refresh(): void {
    this.refreshRequested.next();
  }
}
