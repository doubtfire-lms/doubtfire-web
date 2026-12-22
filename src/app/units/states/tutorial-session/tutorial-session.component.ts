import {AsyncPipe, DOCUMENT, DatePipe} from '@angular/common';
import {HttpErrorResponse} from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import {takeUntilDestroyed, toObservable, toSignal} from '@angular/core/rxjs-interop';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatSlideToggleChange, MatSlideToggleModule} from '@angular/material/slide-toggle';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {
  BehaviorSubject,
  EMPTY,
  Observable,
  Subject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  exhaustMap,
  filter,
  finalize,
  from,
  fromEvent,
  map,
  merge,
  of,
  shareReplay,
  startWith,
  switchMap,
  takeUntil,
  takeWhile,
  tap,
  throwError,
  timeout,
  timer,
} from 'rxjs';
import {
  TutorialSession,
  TutorialSessionParticipant,
  Unit,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {TutorialSessionService} from 'src/app/api/services/tutorial-session.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {RoomMapComponent} from 'src/app/common/tutorial-room/room-map/room-map.component';
import {SessionStudentSearchComponent} from './session-student-search.component';
import {TableManagementComponent} from './table-management.component';

const POLL_INTERVAL_MS = 5_000;
const RETRY_INTERVAL_MS = 30_000;
type SessionAction = 'queue' | 'leave' | 'join' | 'start' | 'table';

@Component({
  selector: 'f-tutorial-session',
  imports: [
    AsyncPipe,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSlideToggleModule,
    RoomMapComponent,
    SessionStudentSearchComponent,
    TableManagementComponent,
    RouterLink,
  ],
  templateUrl: 'tutorial-session.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutorialSessionComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly sessions = inject(TutorialSessionService);
  private readonly users = inject(UserService);
  private readonly router = inject(Router);
  private readonly alerts = inject(AlertService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly action: BehaviorSubject<SessionAction | null> = new BehaviorSubject(null);
  readonly retry: Subject<void> = new Subject();
  readonly pending = toSignal(this.action, {requireSync: true});
  readonly failures = signal(0);
  readonly selectedTableId = signal<number | null>(null);
  readonly studentSearch = signal('');
  readonly connectionInterrupted = computed(() => this.failures() >= 4);

  private readonly page$ = combineLatest([this.route.parent.data, this.route.paramMap]).pipe(
    switchMap(([{unit}, params]) => {
      const id = Number(params.get('sessionId'));
      if (!Number.isSafeInteger(id) || id <= 0) {
        return of({error: 'Invalid tutorial session link.'});
      }

      // Keep the background and viewport stable when refreshing participation.
      const plan$ = this.sessions.getRoomPlan(id).pipe(
        map((plan) => ({plan, message: plan ? '' : 'The room plan is no longer available.'})),
        shareReplay({bufferSize: 1, refCount: true}),
        catchError(() => of({plan: null, message: 'Could not load the room plan.'})),
      );
      return this.watchSession(id).pipe(
        map((session) => ({
          ...this.sessionDetails(unit, session),
          plan$:
            session.roomId && session.roomLayoutId
              ? plan$
              : of({
                  plan: null,
                  message: session.roomId
                    ? 'This room has no configured plan.'
                    : 'No room is assigned to this session.',
                }),
        })),
        takeWhile((page) => !('error' in page), true),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401 || error.status === 403 || error.status === 419) {
            return of({error: 'You do not have permission to view this tutorial session.'});
          }
          if (error.status === 404) {
            return of({error: 'This tutorial session could not be found.'});
          }
          return of({error: 'Could not load the tutorial session. Please try again.'});
        }),
        startWith(null),
      );
    }),
  );

  readonly room = toSignal(this.page$);

  // Share the room's refresh cycle between both searches and the selected table.
  private readonly rosterSession = computed(() => {
    const page = this.room();
    if (!page || 'error' in page || !page.me || !page.session.tutorAccessible) {
      return null;
    }
    return this.selectedTableId() || this.studentSearch().trim() ? page.session : null;
  });
  readonly roster = toSignal(
    toObservable(this.rosterSession).pipe(
      switchMap((session) =>
        session
          ? this.sessions.getAllocations(session.id).pipe(
              takeUntil(this.action.pipe(filter((action) => !!action))),
              timeout(15_000),
              catchError(() => of(null)),
            )
          : of(undefined),
      ),
    ),
  );

  private watchSession(id: number): Observable<TutorialSession> {
    const end: Subject<number> = new Subject();
    const expired$ = end.pipe(
      distinctUntilChanged(),
      switchMap((endsAt) => timer(new Date(endsAt))),
    );
    let retryAfter = 0;

    // Starting a write cancels any older read. Clearing it starts a fresh read immediately.
    return merge(this.action, fromEvent(this.document, 'visibilitychange')).pipe(
      switchMap(() => {
        if (this.document.hidden || this.action.value) {
          return EMPTY;
        }

        const ticks = timer(0, POLL_INTERVAL_MS).pipe(
          filter((tick) => tick === 0 || Date.now() >= retryAfter),
        );
        return merge(ticks, this.retry).pipe(
          exhaustMap(() =>
            this.sessions.getSession(id).pipe(
              timeout(15_000),
              tap((session) => {
                this.failures.set(0);
                retryAfter = 0;
                if (session.endsAt) {
                  end.next(session.endsAt.getTime());
                }
              }),
              catchError((error: HttpErrorResponse) => {
                if ([401, 403, 404, 419].includes(error.status)) {
                  return throwError(() => error);
                }
                this.failures.update((count) => count + 1);
                if (this.connectionInterrupted()) {
                  retryAfter = Date.now() + RETRY_INTERVAL_MS;
                }
                return EMPTY;
              }),
            ),
          ),
        );
      }),
      takeWhile(
        (session) =>
          session.tutorAccessible && !!session.startsAt && session.endsAt?.getTime() > Date.now(),
        true,
      ),
      takeUntil(expired$),
      finalize(() => this.failures.set(0)),
    );
  }

  private sessionDetails(unit: Unit, session: TutorialSession) {
    const tutorial = unit.tutorialFromId(session.tutorialId);
    if (!tutorial) {
      return {error: 'This tutorial session is unavailable in this unit.'};
    }

    const tutors = session.participants.filter((participant) => participant.role === 'tutor');
    const students = session.participants.filter((participant) => participant.role === 'student');
    const me = tutors.find((tutor) => tutor.userId === this.users.currentUser.id);
    const beforeStart = session.startsAt && Date.now() < session.startsAt.getTime();
    const status$ = timer(1000, 1000).pipe(
      startWith(0),
      map(() => {
        const now = Date.now();
        if (session.endsAt && now >= session.endsAt.getTime()) {
          return {label: 'Session ended', accessible: false, queueOpen: false};
        }
        if (!session.tutorAccessible || !session.startsAt || !session.endsAt) {
          return {label: 'Session unavailable', accessible: false, queueOpen: false};
        }
        if (!session.startedAt) {
          return {label: 'Not started', accessible: true, queueOpen: false};
        }
        const started = now >= session.startsAt.getTime();
        const target = started ? session.endsAt : session.startsAt;
        const minutes = Math.ceil((target.getTime() - now) / 60000);
        return {
          label: started ? `In progress · ${minutes} min remaining` : `Starts in ${minutes} min`,
          accessible: true,
          queueOpen: session.queueOpen || (beforeStart && started),
        };
      }),
      takeWhile((status) => status.accessible, true),
    );
    return {unit, tutorial, session, tutors, students, me, status$};
  }

  private performAction<T>(
    action: SessionAction,
    sessionId: number,
    request: Observable<T>,
    onSuccess: (response: T) => void,
    onError: (error: unknown) => void,
  ): void {
    if (this.pending()) {
      return;
    }

    this.action.next(action);
    request
      .pipe(
        timeout(30_000),
        takeUntil(
          this.route.paramMap.pipe(
            filter((params) => Number(params.get('sessionId')) !== sessionId),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.action.next(null)),
      )
      .subscribe({next: onSuccess, error: onError});
  }

  setPersonalQueue(
    sessionId: number,
    me: TutorialSessionParticipant,
    change: MatSlideToggleChange,
  ): void {
    this.performAction(
      'queue',
      sessionId,
      this.sessions.setPersonalQueueOpen(sessionId, change.checked),
      (participant) => {
        me.personalQueueOpen = participant.personalQueueOpen;
      },
      (error) => {
        change.source.checked = me.personalQueueOpen;
        this.alerts.error(
          typeof error === 'string' ? error : 'Could not update your personal queue.',
        );
      },
    );
  }

  updateTable(id: number, request: Observable<void>): void {
    this.performAction(
      'table',
      id,
      request,
      () => this.alerts.success('Table updated.'),
      (error) =>
        this.alerts.error(typeof error === 'string' ? error : 'Could not update the table.'),
    );
  }

  enterRoom(session: TutorialSession): void {
    this.performAction(
      'join',
      session.id,
      this.sessions.join(session.tutorialId),
      (joined) => {
        if (joined.id !== session.id) {
          this.router.navigate(['../', joined.id], {relativeTo: this.route});
        }
      },
      (error) =>
        this.alerts.error(typeof error === 'string' ? error : 'Could not enter the tutorial room.'),
    );
  }

  startTutorial(session: TutorialSession): void {
    this.performAction(
      'start',
      session.id,
      this.sessions.startTutorial(session.id),
      (updated) => {
        session.startedAt = updated.startedAt;
        session.queueOpen = updated.queueOpen;
      },
      (error) =>
        this.alerts.error(typeof error === 'string' ? error : 'Could not start the tutorial.'),
    );
  }

  leaveRoom(sessionId: number): void {
    const leave$ = this.sessions
      .leave(sessionId)
      .pipe(
        switchMap(() => from(this.router.navigate(['../../tutorials'], {relativeTo: this.route}))),
      );
    this.performAction(
      'leave',
      sessionId,
      leave$,
      (navigated) => {
        if (!navigated) {
          this.alerts.error('You left the room. Use Back to tutorials to return to the timetable.');
        }
      },
      (error) =>
        this.alerts.error(typeof error === 'string' ? error : 'Could not leave the tutorial room.'),
    );
  }
}
