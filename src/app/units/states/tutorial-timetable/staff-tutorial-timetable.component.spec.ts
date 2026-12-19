import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {ActivatedRoute, Router, convertToParamMap} from '@angular/router';
import {of} from 'rxjs';
import {AlertService} from 'src/app/common/services/alert.service';
import {UnitTimetableTutorial} from 'src/app/common/tutorial-timetable/tutorial-timetable.component';
import API_URL from 'src/app/config/constants/apiUrl';
import {StaffTutorialTimetableComponent} from './staff-tutorial-timetable.component';

describe('StaffTutorialTimetableComponent room entry', () => {
  let component: StaffTutorialTimetableComponent;
  let http: HttpTestingController;
  const navigate = vi.fn();
  const close = vi.fn();
  const error = vi.fn();
  const tutorial: UnitTimetableTutorial = {
    id: 17,
    unitId: 3,
    unitCode: 'FIT1000',
    abbreviation: 'LAB01',
    campus: null,
    location: 'G01',
    tutorName: 'Alex',
    highlighted: true,
    startAt: '2026-12-07T10:00:00Z',
    endAt: '2026-12-07T12:00:00Z',
  };
  const join = `${API_URL}/tutorials/17/sessions/current/join`;
  const session = {id: 42, tutorial_id: 17, participants: [], tables: []};

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {parent: {paramMap: of(convertToParamMap({unitId: '3'}))}},
        },
        {provide: Router, useValue: {navigate}},
        {provide: AlertService, useValue: {error}},
      ],
    });
    http = TestBed.inject(HttpTestingController);
    component = TestBed.runInInjectionContext(() => new StaffTutorialTimetableComponent());
  });

  afterEach(() => http.verify());

  it('joins the selected tutorial once and opens the returned session after success', () => {
    component.enterRoom(tutorial, close);
    component.enterRoom(tutorial, close);
    expect(component.joining()).toBe(true);
    expect(close).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    http.expectOne({method: 'POST', url: join}).flush(session);
    expect(close).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(['/units', 3, 'tutorial-sessions', 42]);
    expect(component.joining()).toBe(false);
  });

  it.each([403, 409])('keeps the dialog open and allows retry after HTTP %i', (status) => {
    component.enterRoom(tutorial, close);
    http.expectOne(join).flush(null, {status, statusText: 'Cannot join'});
    expect(error).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(component.joining()).toBe(false);
    component.enterRoom(tutorial, close);
    http.expectOne(join).flush(session);
    expect(navigate).toHaveBeenCalledOnce();
  });
});
