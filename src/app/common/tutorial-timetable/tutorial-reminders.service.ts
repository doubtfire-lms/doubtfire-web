import {Injectable, Signal, computed, inject, signal} from '@angular/core';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  exhaustMap,
  filter,
  fromEvent,
  map,
  merge,
  of,
  startWith,
  switchMap,
  timer,
} from 'rxjs';
import {UserService} from 'src/app/api/services/user.service';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {StaffTutorialService} from './staff-tutorial.service';
import {UnitTimetableTutorial} from './tutorial-timetable.component';

interface TutorialReminder {
  tutorial: UnitTimetableTutorial;
  message: string;
}

function occurrence(tutorial: UnitTimetableTutorial): string {
  return `${tutorial.id}:${tutorial.startAt}`;
}

@Injectable({providedIn: 'root'})
export class TutorialRemindersService {
  readonly staff = inject(StaffTutorialService);
  private readonly users = inject(UserService);
  private readonly read = signal<string[]>([]);

  private readonly allocations = inject(GlobalStateService).unitRolesSubject.pipe(
    map((roles) => {
      const userId = this.users.currentUser?.id;
      const ids = (roles ?? [])
        .filter(
          (role) =>
            role.user?.id === userId &&
            role.unit?.active &&
            !role.observerOnly &&
            (role.role === 'Tutor' || role.role === 'Convenor'),
        )
        .map((role) => role.unit.id);
      return {userId, units: [...new Set(ids)].sort()};
    }),
    distinctUntilChanged((a, b) => a.userId === b.userId && a.units.join() === b.units.join()),
    switchMap(({userId, units}) => {
      this.read.set(this.readOccurrences(userId));
      if (!userId || !units.length) {
        return of([]);
      }

      // Refresh allocations separately from the exact access, start and end times.
      return merge(timer(0, 5 * 60_000), fromEvent(document, 'visibilitychange')).pipe(
        filter(() => !document.hidden),
        exhaustMap(() =>
          combineLatest(units.map((id) => this.staff.loadWeek(id).pipe(catchError(() => of([]))))),
        ),
        map((weeks) => weeks.flat().filter((tutorial) => tutorial.highlighted)),
        startWith([] as UnitTimetableTutorial[]),
      );
    }),
  );

  readonly rooms: Signal<TutorialReminder[]> = toSignal(
    this.allocations.pipe(
      switchMap((tutorials: UnitTimetableTutorial[]) => {
        const boundaries = tutorials
          .flatMap((t) => [t.tutorAccessibleFrom, t.startAt, t.endAt])
          .map((time) => Date.parse(time))
          .filter((time) => time > Date.now());
        return merge(of(0), ...[...new Set(boundaries)].map((time) => timer(new Date(time)))).pipe(
          map(() => {
            const now = Date.now();
            return tutorials
              .filter((t) => Date.parse(t.tutorAccessibleFrom) <= now && now < Date.parse(t.endAt))
              .map((tutorial) => ({
                tutorial,
                message:
                  now < Date.parse(tutorial.startAt)
                    ? 'Your tutorial is starting soon'
                    : 'Your tutorial is in progress',
              }));
          }),
        );
      }),
    ),
    {initialValue: [] as TutorialReminder[]},
  );

  readonly unread = computed(
    () => this.rooms().filter(({tutorial}) => !this.read().includes(occurrence(tutorial))).length,
  );

  constructor() {
    this.staff.joined.pipe(takeUntilDestroyed()).subscribe((tutorial) => {
      this.markRead([tutorial]);
    });
  }

  private readOccurrences(userId: number): string[] {
    try {
      return sessionStorage.getItem(`tutorial-reminders:${userId}`)?.split('|') ?? [];
    } catch {
      return [];
    }
  }

  markRead(tutorials = this.rooms().map((room) => room.tutorial)): void {
    const keys = [...new Set([...this.read(), ...tutorials.map(occurrence)])].slice(-50);
    this.read.set(keys);
    try {
      sessionStorage.setItem(`tutorial-reminders:${this.users.currentUser.id}`, keys.join('|'));
    } catch {
      // Keep the in-memory read state if browser storage is unavailable.
    }
  }
}
