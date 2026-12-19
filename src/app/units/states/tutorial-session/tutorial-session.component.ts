import {AsyncPipe, DatePipe} from '@angular/common';
import {HttpErrorResponse} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {catchError, combineLatest, distinctUntilChanged, map, of, startWith, switchMap, timer} from 'rxjs';
import {TutorialSession, Unit, UserService} from 'src/app/api/models/doubtfire-model';
import {TutorialSessionService} from 'src/app/api/services/tutorial-session.service';

@Component({
  selector: 'f-tutorial-session',
  imports: [AsyncPipe, DatePipe, MatButtonModule, MatIconModule, MatProgressSpinnerModule, RouterLink],
  templateUrl: 'tutorial-session.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutorialSessionComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly sessions = inject(TutorialSessionService);
  private readonly users = inject(UserService);

  readonly page$ = combineLatest([this.route.parent.data, this.route.paramMap]).pipe(
    switchMap(([{unit}, params]) => {
      const id = Number(params.get('sessionId'));
      if (!Number.isSafeInteger(id) || id <= 0) {
        return of({error: 'Invalid tutorial session link.'});
      }

      return this.sessions.getSession(id).pipe(
        map((session) => this.sessionDetails(unit, session)),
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

    const joined = session.participants.some(
      (participant) => participant.role === 'tutor' && participant.userId === this.users.currentUser.id,
    );
    const status$ = timer(0, 1000).pipe(
      map(() => {
        const now = Date.now();
        if (session.endsAt && now >= session.endsAt.getTime()) {
          return 'Session ended';
        }
        if (!session.tutorAccessible || !session.startsAt || !session.endsAt) {
          return 'Session unavailable';
        }
        return now < session.startsAt.getTime() ? 'Starting soon' : 'In progress';
      }),
      distinctUntilChanged(),
    );
    return {unit, tutorial, session, joined, status$};
  }
}
