import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {Router} from '@angular/router';
import {BehaviorSubject, Subject, of} from 'rxjs';
import {TutorialReminder, TutorialReminderResponse} from 'src/app/api/models/notification';
import {NotificationService} from 'src/app/api/services/notification.service';
import {UserService} from 'src/app/api/services/user.service';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {TutorialBannerComponent} from './tutorial-banner.component';
import {TutorialReminderDetailsComponent} from './tutorial-reminder-details.component';
import {TutorialRemindersService} from './tutorial-reminders.service';
import {TutorialRoomEntryService} from './tutorial-room-entry.service';

describe('TutorialRemindersService', () => {
  const user = {id: 51};
  const roles = new BehaviorSubject([]);
  const joined: Subject<unknown> = new Subject();
  const tutorialRemindersChanged$: Subject<void> = new Subject();
  const tutorial = {
    id: 1,
    unitId: 2,
    abbreviation: 'T01',
    unitCode: 'FIT1000',
    location: 'Room A',
    startAt: '2026-12-07T10:00:00+11:00',
    endAt: '2026-12-07T11:00:00+11:00',
  };
  const staffRoom: TutorialReminder = {
    key: 'staff-key',
    tutorial,
    message: 'Your tutorial is starting soon',
    destination: {type: 'tutorial_session'},
  };
  const studentRoom: TutorialReminder = {
    key: 'student-key',
    tutorial: {...tutorial, projectId: 9},
    message: 'Your tutorial is in progress',
    destination: {type: 'project_tutorials', path: '/projects/9/tutorials'},
  };
  const reassigned: TutorialReminder = {
    ...studentRoom,
    key: 'student-key:allocation:change-1',
    allocationChange: {id: 'change-1', tableLabel: 'B2'},
  };
  const response: TutorialReminderResponse = {
    reminders: [staffRoom],
    unreadCount: 1,
    refreshAfterMs: 1000,
  };
  const getTutorialReminders = vi.fn((_keys: string[], projectId?: number) =>
    of(projectId ? {...response, reminders: [studentRoom], unreadCount: 0} : response),
  );
  const joining = vi.fn(() => false);
  const enterRoom = vi.fn();
  const navigateByUrl = vi.fn();

  beforeEach(() => {
    user.id = 51;
    vi.useFakeTimers();
    vi.clearAllMocks();
    getTutorialReminders.mockReset();
    joining.mockReturnValue(false);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: GlobalStateService,
          useValue: {unitRolesSubject: roles, projectsSubject: of([])},
        },
        {provide: Router, useValue: {navigateByUrl, url: '/projects/9/tutorials/1/room'}},
        {provide: NotificationService, useValue: {getTutorialReminders, tutorialRemindersChanged$}},
        {provide: UserService, useValue: {currentUser: user}},
        {provide: TutorialRoomEntryService, useValue: {joined, joining, enterRoom}},
      ],
    });
  });

  afterEach(() => {
    sessionStorage.removeItem('tutorial-reminders:51');
    vi.useRealTimers();
  });

  it('displays the server response and refreshes at the supplied boundary', () => {
    const reminders = TestBed.inject(TutorialRemindersService);
    expect(reminders.rooms()).toEqual([staffRoom]);
    expect(reminders.unread()).toBe(1);
    getTutorialReminders.mockReturnValueOnce(of({...response, reminders: [], unreadCount: 0}));
    vi.advanceTimersByTime(999);
    expect(getTutorialReminders).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1);
    expect(reminders.rooms()).toEqual([]);
    expect(reminders.unread()).toBe(0);
    vi.advanceTimersByTime(response.refreshAfterMs);
    expect(getTutorialReminders).toHaveBeenCalledTimes(3);
    expect(reminders.rooms()).toEqual([staffRoom]);
  });

  it('opens the student tutorial room and sends the occurrence key back', () => {
    getTutorialReminders.mockReturnValueOnce(of({...response, reminders: [studentRoom]}));
    const reminders = TestBed.inject(TutorialRemindersService);
    getTutorialReminders.mockReturnValueOnce(
      of({...response, reminders: [studentRoom], unreadCount: 0}),
    );
    reminders.open(studentRoom);
    expect(navigateByUrl).toHaveBeenCalledWith('/projects/9/tutorials/1/room');
    expect(enterRoom).not.toHaveBeenCalled();
    expect(getTutorialReminders).toHaveBeenLastCalledWith(['student-key'], undefined);
    expect(reminders.unread()).toBe(0);
    expect(reminders.rooms()).toEqual([studentRoom]);
  });

  it('refreshes reminders on a change and reloads an already open room when clicked', () => {
    getTutorialReminders.mockReturnValueOnce(of({...response, reminders: [studentRoom]}));
    const reminders = TestBed.inject(TutorialRemindersService);
    getTutorialReminders.mockReturnValueOnce(of({...response, reminders: [reassigned]}));
    tutorialRemindersChanged$.next();
    expect(reminders.rooms()).toEqual([reassigned]);
    expect(navigateByUrl).not.toHaveBeenCalled();

    reminders.open(reassigned);
    expect(getTutorialReminders).toHaveBeenLastCalledWith([reassigned.key], undefined);
    expect(navigateByUrl).toHaveBeenCalledWith(
      '/projects/9/tutorials/1/room?allocationChange=change-1',
      {
        replaceUrl: true,
      },
    );
  });

  it('shows allocation changes only in the dropdown and keeps the banner unchanged', () => {
    const fixture = TestBed.createComponent(TutorialReminderDetailsComponent);
    fixture.componentRef.setInput('room', reassigned);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(studentRoom.message);
    expect(fixture.nativeElement.textContent).not.toContain('Table B2');
    fixture.componentRef.setInput('showUnit', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Table B2');
    fixture.componentRef.setInput('room', {
      ...studentRoom,
      allocationChange: {id: 'change-2', tableLabel: null},
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Your table allocation has been removed');
    expect(fixture.nativeElement.textContent).not.toContain('Table B2');
  });

  it('marks a staff reminder read only after a successful join and clears it on logout', () => {
    const reminders = TestBed.inject(TutorialRemindersService);
    reminders.open(staffRoom);
    expect(enterRoom).toHaveBeenCalledWith(tutorial);
    expect(reminders.unread()).toBe(1);
    joining.mockReturnValue(true);
    expect(reminders.isJoining(staffRoom)).toBe(true);
    expect(reminders.isJoining(studentRoom)).toBe(false);
    getTutorialReminders.mockReturnValueOnce(of({...response, unreadCount: 0}));
    joined.next(tutorial);
    expect(getTutorialReminders).toHaveBeenLastCalledWith(['staff-key'], undefined);
    expect(reminders.unread()).toBe(0);
    expect(reminders.rooms()).toHaveLength(1);
    user.id = undefined;
    roles.next([]);
    expect(reminders.rooms()).toEqual([]);
  });

  it('limits staff banners to the current unit and excludes student reminders', () => {
    getTutorialReminders.mockReturnValueOnce(
      of({...response, reminders: [staffRoom, studentRoom]}),
    );
    const fixture = TestBed.createComponent(TutorialBannerComponent);
    fixture.componentRef.setInput('unitId', 2);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(staffRoom.message);
    expect(fixture.nativeElement.textContent).not.toContain(studentRoom.message);
    fixture.componentRef.setInput('unitId', 3);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain(staffRoom.message);
  });

  it('offers a return to the room for a checked-in student', () => {
    getTutorialReminders.mockReturnValueOnce(
      of({...response, reminders: [{...studentRoom, checkedIn: true}]}),
    );
    const fixture = TestBed.createComponent(TutorialBannerComponent);
    fixture.componentRef.setInput('projectId', 9);
    fixture.componentRef.setInput('studentId', user.id);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Return to room');
  });

  it('keeps student previews separate from the signed-in user’s badge', () => {
    const fixture = TestBed.createComponent(TutorialBannerComponent);
    fixture.componentRef.setInput('projectId', 9);
    fixture.componentRef.setInput('studentId', 52);
    fixture.detectChanges();
    TestBed.tick();
    fixture.detectChanges();

    expect(getTutorialReminders).toHaveBeenCalledWith([], 9);
    expect(fixture.nativeElement.textContent).toContain(studentRoom.message);
    expect(fixture.nativeElement.textContent).toContain('Enter room');
    expect(fixture.nativeElement.textContent).toContain('T01');
    expect(fixture.nativeElement.textContent).toContain('Room A');
    expect(fixture.nativeElement.textContent).not.toContain('FIT1000');
    expect(TestBed.inject(TutorialRemindersService).unread()).toBe(1);
  });

  it('shows the unit and tutorial code together only once in notification details', () => {
    const fixture = TestBed.createComponent(TutorialReminderDetailsComponent);
    fixture.componentRef.setInput('room', staffRoom);
    fixture.componentRef.setInput('showUnit', true);
    fixture.detectChanges();

    const content = fixture.nativeElement.textContent;
    expect(content).toContain('FIT1000 · T01');
    expect(content.match(/T01/g)).toHaveLength(1);
    expect(content).toContain('Room A');
  });
});
