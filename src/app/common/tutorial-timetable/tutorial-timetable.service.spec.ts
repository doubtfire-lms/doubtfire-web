import {describe, expect, it} from 'vitest';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {firstValueFrom} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {TutorialTimetableService} from './tutorial-timetable.service';

describe('TutorialTimetableService', () => {
  it('uses project enrolment even when the viewer teaches another tutorial', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const timetable = TestBed.inject(TutorialTimetableService);
    const entries = [
      {id: 1, isEnrolled: true, isAssignedToMe: false},
      {id: 2, isEnrolled: false, isAssignedToMe: true},
    ];

    const student = firstValueFrom(timetable.loadWeek('projects', 9));
    http.expectOne(`${API_URL}/projects/9/tutorials/timetable`).flush(entries);
    expect((await student).map((entry) => entry.highlighted)).toEqual([true, false]);

    const staff = firstValueFrom(timetable.loadWeek('units', 3));
    http.expectOne(`${API_URL}/units/3/tutorials/timetable`).flush(entries);
    expect((await staff).map((entry) => entry.highlighted)).toEqual([false, true]);
    http.verify();
  });
});
