import {AsyncPipe, DatePipe} from '@angular/common';
import {HttpErrorResponse} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {
  EMPTY,
  Subject,
  catchError,
  combineLatest,
  exhaustMap,
  finalize,
  map,
  of,
  startWith,
  switchMap,
  tap,
  throwError,
  timeout,
} from 'rxjs';
import {Project} from 'src/app/api/models/doubtfire-model';
import {
  StudentTutorialSession,
  StudentTutorialSessionService,
} from 'src/app/api/services/student-tutorial-session.service';
import {TutorialRemindersService} from 'src/app/common/tutorial-timetable/tutorial-reminders.service';

@Component({
  selector: 'f-tutorial-room',
  imports: [
    AsyncPipe,
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    RouterLink,
  ],
  templateUrl: './tutorial-room.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutorialRoomComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly sessions = inject(StudentTutorialSessionService);
  private readonly reminders = inject(TutorialRemindersService);
  readonly changingTable = signal(false);
  readonly refresh: Subject<void> = new Subject();
  readonly confirm: Subject<StudentTutorialSession> = new Subject();
  readonly submitting = signal(false);
  readonly checkInError = signal('');
  tableLabel = '';

  readonly page$ = combineLatest([
    this.route.parent.data,
    this.route.paramMap,
    // Opening an allocation notification can target the room already on screen.
    this.route.queryParamMap,
    this.refresh.pipe(startWith(undefined)),
  ]).pipe(
    switchMap(([data, params]) => {
      this.setChangingTable(false);
      const project = data.project as Project;
      const tutorial = project.unit.tutorialFromId(Number(params.get('tutorialId')));
      if (!tutorial) {
        return of({error: 'This tutorial could not be found.', retry: false});
      }

      return this.sessions.getSession(project.id, tutorial.id).pipe(
        timeout(15_000),
        switchMap((session) =>
          this.confirm.pipe(
            exhaustMap((current) => this.checkIn(project.id, tutorial.id, current)),
            startWith(session),
          ),
        ),
        tap((session) => {
          const room = this.reminders
            .rooms()
            .find(({tutorial: item}) => item.projectId === project.id && item.id === tutorial.id);
          if (room && !!room.checkedIn !== (session.status === 'checked_in')) {
            this.reminders.refresh();
          }
        }),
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

  setChangingTable(changing: boolean): void {
    this.changingTable.set(changing);
    this.tableLabel = '';
    this.checkInError.set('');
  }

  private checkIn(projectId: number, tutorialId: number, session: StudentTutorialSession) {
    const label = this.tableLabel.trim();
    const visitId = this.changingTable() ? session.current_visit_id : undefined;
    if (!label || (!session.can_check_in && !visitId)) {
      return EMPTY;
    }

    const expectedTableId = session.allocated_table?.id ?? null;
    this.submitting.set(true);
    this.checkInError.set('');
    return this.sessions.checkIn(projectId, tutorialId, label, expectedTableId, visitId).pipe(
      timeout(15_000),
      tap(() => this.setChangingTable(false)),
      catchError((error: HttpErrorResponse) => {
        if ([401, 403, 419].includes(error.status)) {
          return throwError(() => error);
        }
        const updated = error.error?.session as StudentTutorialSession | undefined;
        if (
          visitId &&
          updated &&
          (!updated.can_change_table || updated.current_visit_id !== visitId)
        ) {
          this.setChangingTable(false);
        }
        if (updated && (updated.allocated_table?.id ?? null) !== expectedTableId) {
          this.tableLabel = '';
        }
        const message = [400, 404, 409].includes(error.status) && error.error?.error;
        this.checkInError.set(
          typeof message === 'string' ? message : 'Could not check in. Please try again.',
        );
        return updated ? of(updated) : EMPTY;
      }),
      finalize(() => this.submitting.set(false)),
    );
  }
}
