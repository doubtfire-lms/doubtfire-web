import {HttpErrorResponse} from '@angular/common/http';
import {DestroyRef, Injectable, inject, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {Router} from '@angular/router';
import {Subject, finalize} from 'rxjs';
import {TutorialSessionService} from 'src/app/api/services/tutorial-session.service';
import {AlertService} from 'src/app/common/services/alert.service';
import type {UnitTimetableTutorial} from './tutorial-timetable.component';

type RoomEntry = Pick<UnitTimetableTutorial, 'id' | 'unitId' | 'startAt'>;

@Injectable({providedIn: 'root'})
export class TutorialRoomEntryService {
  private readonly router = inject(Router);
  private readonly sessions = inject(TutorialSessionService);
  private readonly alerts = inject(AlertService);
  private readonly destroyRef = inject(DestroyRef);
  readonly joined: Subject<RoomEntry> = new Subject();
  readonly joining = signal(false);

  enterRoom(tutorial: RoomEntry, close?: () => void): void {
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
}
