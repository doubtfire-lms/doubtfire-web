import {HttpClient} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {distinctUntilChanged, map} from 'rxjs';
import {UnitTimetableTutorial} from 'src/app/common/tutorial-timetable/tutorial-timetable.component';
import API_URL from 'src/app/config/constants/apiUrl';

interface StaffTimetableTutorial extends Omit<UnitTimetableTutorial, 'location' | 'highlighted'> {
  meetingLocation: string;
  room: {location_label: string} | null;
  isAssignedToMe: boolean;
}

@Component({
  selector: 'f-staff-tutorial-timetable',
  templateUrl: 'staff-tutorial-timetable.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StaffTutorialTimetableComponent {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);

  readonly loadWeek$ = this.route.parent.paramMap.pipe(
    map((params) => params.get('unitId')),
    distinctUntilChanged(),
    map((unitId) => (weekStart: string) => this.loadWeek(unitId, weekStart)),
  );

  private loadWeek(unitId: string, weekStart: string) {
    return this.http
      .get<StaffTimetableTutorial[]>(`${API_URL}/units/${unitId}/tutorials/timetable`, {
        params: {week_start: weekStart},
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
