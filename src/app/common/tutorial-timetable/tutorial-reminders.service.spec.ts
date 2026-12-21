import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {BehaviorSubject, Subject, of} from 'rxjs';
import {UserService} from 'src/app/api/services/user.service';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {StaffTutorialService} from './staff-tutorial.service';
import {TutorialRemindersService} from './tutorial-reminders.service';

describe('TutorialRemindersService', () => {
  const role = {user: {id: 51}, role: 'Tutor', unit: {id: 2, active: true}};
  const roles = new BehaviorSubject([role]);
  const joined: Subject<unknown> = new Subject();
  const tutorial = {
    id: 1,
    unitId: 2,
    highlighted: true,
    tutorAccessibleFrom: '2026-12-07T09:45:00+11:00',
    startAt: '2026-12-07T10:00:00+11:00',
    endAt: '2026-12-07T11:00:00+11:00',
  };
  const loadWeek = vi.fn(() => of([tutorial, {...tutorial, id: 2, highlighted: false}]));

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T09:44:59+11:00'));
    roles.next([role, role, {...role, user: {id: 52}, unit: {id: 3, active: true}}]);
    loadWeek.mockClear();
    TestBed.configureTestingModule({
      providers: [
        {provide: GlobalStateService, useValue: {unitRolesSubject: roles}},
        {provide: UserService, useValue: {currentUser: role.user}},
        {provide: StaffTutorialService, useValue: {joined, loadWeek}},
      ],
    });
  });

  afterEach(() => {
    sessionStorage.removeItem('tutorial-reminders:51');
    vi.useRealTimers();
  });

  it('shows only allocated rooms from early access until the exclusive end', () => {
    const reminders = TestBed.inject(TutorialRemindersService);
    vi.advanceTimersByTime(0);
    expect(loadWeek).toHaveBeenCalledExactlyOnceWith(2);
    expect(reminders.rooms()).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(reminders.rooms()).toEqual([{tutorial, message: 'Your tutorial is starting soon'}]);
    expect(reminders.unread()).toBe(1);
    vi.advanceTimersByTime(15 * 60_000);
    expect(reminders.rooms()[0].message).toBe('Your tutorial is in progress');
    expect(reminders.unread()).toBe(1);
    vi.advanceTimersByTime(60 * 60_000);
    expect(reminders.rooms()).toEqual([]);
    expect(reminders.unread()).toBe(0);
  });

  it('keeps a joined room accessible without a badge until roles are cleared', () => {
    const reminders = TestBed.inject(TutorialRemindersService);
    vi.advanceTimersByTime(1000);
    joined.next(tutorial);
    vi.advanceTimersByTime(5 * 60_000);
    expect(reminders.unread()).toBe(0);
    expect(reminders.rooms()).toHaveLength(1);
    roles.next([]);
    expect(reminders.rooms()).toEqual([]);
  });
});
