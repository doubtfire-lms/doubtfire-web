import {AsyncPipe, DatePipe} from '@angular/common';
import {HttpErrorResponse} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, DestroyRef, inject, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatSlideToggleChange, MatSlideToggleModule} from '@angular/material/slide-toggle';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {
  Subject,
  catchError,
  combineLatest,
  finalize,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
  takeWhile,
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
  readonly refresh: Subject<void> = new Subject();
  readonly pending = signal<'queue' | 'leave' | null>(null);

  readonly page$ = combineLatest([this.route.parent.data, this.route.paramMap]).pipe(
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
      return this.refresh.pipe(
        startWith(null),
        switchMap(() => this.sessions.getSession(id)),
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
        catchError((error: HttpErrorResponse) => {
          if (error.status === 403) {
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

  setPersonalQueue(
    sessionId: number,
    me: TutorialSessionParticipant,
    change: MatSlideToggleChange,
  ): void {
    if (this.pending()) {
      return;
    }

    this.pending.set('queue');
    this.sessions
      .setPersonalQueueOpen(sessionId, change.checked)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pending.set(null)),
      )
      .subscribe({
        next: (participant) => {
          me.personalQueueOpen = participant.personalQueueOpen;
        },
        error: (error) => {
          change.source.checked = me.personalQueueOpen;
          this.alerts.error(
            typeof error === 'string' ? error : 'Could not update your personal queue.',
          );
        },
      });
  }

  leaveRoom(sessionId: number): void {
    if (this.pending()) {
      return;
    }

    this.pending.set('leave');
    this.sessions
      .leave(sessionId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pending.set(null)),
      )
      .subscribe({
        next: () => {
          if (Number(this.route.snapshot.paramMap.get('sessionId')) === sessionId) {
            this.router.navigate(['../../tutorials'], {relativeTo: this.route});
          }
        },
        error: (error) => {
          this.alerts.error(
            typeof error === 'string' ? error : 'Could not leave the tutorial room.',
          );
        },
      });
  }
}
