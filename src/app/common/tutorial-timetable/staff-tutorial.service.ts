import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {DestroyRef, Injectable, inject, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {Observable, Subject, finalize, map} from 'rxjs';
import {TutorialSessionService} from 'src/app/api/services/tutorial-session.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {UnitTimetableTutorial} from 'src/app/common/tutorial-timetable/tutorial-timetable.component';
import API_URL from 'src/app/config/constants/apiUrl';

interface StaffTimetableTutorial extends Omit<UnitTimetableTutorial, 'location' | 'highlighted'> {
  meetingLocation: string;
  room: {location_label: string} | null;
  isAssignedToMe: boolean;
}

@Injectable({providedIn: 'root'})
export class StaffTutorialService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly sessions = inject(TutorialSessionService);
  private readonly alerts = inject(AlertService);
  private readonly destroyRef = inject(DestroyRef);
  readonly joined: Subject<UnitTimetableTutorial> = new Subject();
  readonly joining = signal(false);

  enterRoom(tutorial: UnitTimetableTutorial, close?: () => void): void {
    if (this.joining()) {
      return;
    }

    this.joining.set(true);
    this.sessions
      .join(tutorial.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.joining.set(false)),
      )
      .subscribe({
        next: (session) => {
          this.joined.next(tutorial);
          close?.();
          this.router.navigate(['/units', tutorial.unitId, 'tutorial-sessions', session.id]);
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 403) {
            this.alerts.error('You do not have permission to enter this tutorial.');
          } else if (error.status === 409) {
            this.alerts.error('This tutorial is outside its scheduled access window.');
          } else {
            this.alerts.error('Could not enter the tutorial room. Please try again.');
          }
        },
      });
  }

  loadWeek(unitId: number, weekStart?: string): Observable<UnitTimetableTutorial[]> {
    return this.http
      .get<StaffTimetableTutorial[]>(`${API_URL}/units/${unitId}/tutorials/timetable`, {
        params: weekStart ? {week_start: weekStart} : {},
      })
      .pipe(
        map((tutorials) =>
          tutorials.map(({meetingLocation, room, isAssignedToMe, ...tutorial}) => ({
            ...tutorial,
            location: room?.location_label || meetingLocation,
            highlighted: isAssignedToMe,
          })),
        ),
      );
  }
}
