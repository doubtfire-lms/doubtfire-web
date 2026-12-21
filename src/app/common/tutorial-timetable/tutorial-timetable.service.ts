import {HttpClient} from '@angular/common/http';
import {Injectable, inject} from '@angular/core';
import {Observable, map} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {UnitTimetableTutorial} from './tutorial-timetable.component';

interface TimetableEntry extends Omit<UnitTimetableTutorial, 'location' | 'highlighted'> {
  meetingLocation: string;
  room: {location_label: string} | null;
  isAssignedToMe: boolean;
  isEnrolled?: boolean;
}

@Injectable({providedIn: 'root'})
export class TutorialTimetableService {
  private readonly http = inject(HttpClient);

  loadWeek(
    scope: 'units' | 'projects',
    id: number,
    weekStart?: string,
  ): Observable<UnitTimetableTutorial[]> {
    return this.http
      .get<TimetableEntry[]>(`${API_URL}/${scope}/${id}/tutorials/timetable`, {
        params: weekStart ? {week_start: weekStart} : {},
      })
      .pipe(
        map((entries) =>
          entries.map(({meetingLocation, room, isAssignedToMe, isEnrolled, ...tutorial}) => ({
            ...tutorial,
            location: room?.location_label || meetingLocation,
            highlighted: scope === 'projects' ? isEnrolled === true : isAssignedToMe,
          })),
        ),
      );
  }
}
