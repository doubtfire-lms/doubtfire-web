import {AsyncPipe, DatePipe} from '@angular/common';
import {HttpErrorResponse} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {Subject, catchError, combineLatest, map, of, startWith, switchMap, timeout} from 'rxjs';
import {Project} from 'src/app/api/models/doubtfire-model';
import {StudentTutorialSessionService} from 'src/app/api/services/student-tutorial-session.service';

@Component({
  selector: 'f-tutorial-room',
  imports: [
    AsyncPipe,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    RouterLink,
  ],
  templateUrl: './tutorial-room.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutorialRoomComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly sessions = inject(StudentTutorialSessionService);
  readonly refresh: Subject<void> = new Subject();

  readonly page$ = combineLatest([
    this.route.parent.data,
    this.route.paramMap,
    this.refresh.pipe(startWith(undefined)),
  ]).pipe(
    switchMap(([data, params]) => {
      const project = data.project as Project;
      const tutorial = project.unit.tutorialFromId(Number(params.get('tutorialId')));
      if (!tutorial) {
        return of({error: 'This tutorial could not be found.', retry: false});
      }

      return this.sessions.getSession(project.id, tutorial.id).pipe(
        timeout(15_000),
        map((session) => ({unit: project.unit, tutorial, session})),
        catchError((error: HttpErrorResponse) => {
          if ([401, 403, 419].includes(error.status)) {
            return of({error: 'You do not have access to this tutorial room.', retry: false});
          }
          return of({error: 'Could not load the tutorial room. Please try again.', retry: true});
        }),
        startWith(null),
      );
    }),
  );
}
