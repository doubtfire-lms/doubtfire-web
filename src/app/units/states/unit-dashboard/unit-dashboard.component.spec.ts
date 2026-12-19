import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestbedHarnessEnvironment} from '@angular/cdk/testing/testbed';
import {TestBed} from '@angular/core/testing';
import {MatSelectHarness} from '@angular/material/select/testing';
import {By} from '@angular/platform-browser';
import {RouterLink, provideRouter} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {BehaviorSubject, NEVER, of} from 'rxjs';
import {
  ProjectService,
  TaskService,
  Tutorial,
  Unit,
  UnitRole,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {NotificationService} from 'src/app/api/services/notification.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {TutorialRemindersService} from 'src/app/common/tutorial-timetable/tutorial-reminders.service';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {UnitDashboardComponent} from './unit-dashboard.component';

describe('UnitDashboardComponent', () => {
  let harness: RouterTestingHarness;
  let unit: Unit;
  let otherStaff: UnitRole;
  let currentView: BehaviorSubject<{entity: UnitRole} | null>;
  const getStaffWeeklySummary = vi.fn(() => NEVER);
  const rooms = vi.fn(() => []);
  const enterRoom = vi.fn();

  beforeEach(async () => {
    getStaffWeeklySummary.mockClear();
    rooms.mockReset();
    enterRoom.mockClear();
    currentView = new BehaviorSubject<{entity: UnitRole} | null>(null);
    unit = Object.assign(new Unit(), {id: 1, getUserMarkingSessions: () => of([])});
    unit.getTaWorkload = () => of([]);
    unit.getTaskTurnaround = () => of({unit_id: 1, task_definitions: []});
    otherStaff = Object.assign(new UnitRole(), {
      id: 7,
      unit,
      role: 'Tutor',
      user: {id: 70, name: 'Sam Wu'},
      canMarkOverflowTasks: true,
    });
    unit.staffCache.add(otherStaff);

    await TestBed.configureTestingModule({
      imports: [UnitDashboardComponent],
      providers: [
        provideRouter([
          {
            path: 'units/:unitId',
            data: {unit},
            children: [{path: 'dashboard', component: UnitDashboardComponent}],
          },
        ]),
        {provide: ProjectService, useValue: {loadStudents: () => NEVER}},
        {
          provide: TaskService,
          useValue: {
            getOverflowAvailableToClaimCount: () => NEVER,
            getModerationCount: () => of(2),
          },
        },
        {provide: UserService, useValue: {currentUser: {id: 10}}},
        {provide: NotificationService, useValue: {getStaffWeeklySummary}},
        {provide: AlertService, useValue: {}},
        {
          provide: TutorialRemindersService,
          useValue: {rooms, staff: {joining: () => false, enterRoom}},
        },
        {provide: GlobalStateService, useValue: {currentViewAndEntitySubject$: currentView}},
      ],
    }).compileComponents();
  });

  async function openDashboard(role: string, assigned = true): Promise<HTMLElement> {
    const viewer = Object.assign(new UnitRole(), {
      unit,
      role,
      observerOnly: !assigned && role === 'Convenor',
      user: {id: 10, name: 'Alex Lee'},
    });
    if (assigned) {
      viewer.id = 1;
      unit.staffCache.add(viewer);
    }
    currentView.next({entity: viewer});
    harness = await RouterTestingHarness.create('/units/1/dashboard');
    return harness.routeNativeElement;
  }

  it('offers entry only for reminders in the current unit', async () => {
    const tutorial = {id: 10, unitId: 1, abbreviation: 'T03', location: 'Room B2.14'};
    rooms.mockReturnValue([
      {tutorial, message: 'Your tutorial is starting soon'},
      {tutorial: {id: 11, unitId: 2, abbreviation: 'T04'}, message: 'Other unit'},
    ]);
    const page = await openDashboard('Tutor');
    expect(page.textContent).toContain('Your tutorial is starting soon');
    expect(page.textContent).toContain('Room B2.14');
    expect(page.textContent).not.toContain('Other unit');
    page.querySelector<HTMLButtonElement>('section[role="status"] button').click();
    expect(enterRoom).toHaveBeenCalledWith(tutorial);
  });

  it('renders the tutor dashboard loading state for a tutor', async () => {
    const page = await openDashboard('Tutor');

    expect(page.querySelector('button[aria-pressed="true"]')?.textContent).toContain('Tutor');
    expect(page.textContent).toContain('Awaiting feedback');
    expect(page.textContent).not.toContain('Needs help');
    expect(page.textContent).toContain('Feedback overdue');
    expect(page.querySelectorAll('f-tutor-dashboard a[href] mat-card')).toHaveLength(2);
    expect(page.querySelector('f-weekly-timesheet mat-card')).not.toBeNull();
    expect(getStaffWeeklySummary).toHaveBeenCalledExactlyOnceWith(1, 1);
    expect(page.querySelector('f-latest-weekly-summary mat-card')).not.toBeNull();
    expect(page.textContent).toContain('... unread task comments');
    expect(page.querySelector('[role="status"]')?.textContent).toContain('Loading weekly summary');
    expect(page.querySelectorAll('f-tutor-dashboard a[href$="/units/1/tasks/inbox"]')).toHaveLength(
      2,
    );
  });

  it('shows the mentor moderation count before students have loaded', async () => {
    otherStaff.mentorId = 1;
    const page = await openDashboard('Tutor');

    expect(
      page.querySelector('f-tutor-dashboard a[href$="/units/1/tasks/moderation"]')?.textContent,
    ).toMatch(/Moderation queue\s*2/);
  });

  it('opens the default inbox for Awaiting feedback and filters Feedback overdue', async () => {
    await openDashboard('Tutor');
    const links = harness.routeDebugElement
      .queryAll(By.css('f-tutor-dashboard a:has(f-dashboard-count-card)'))
      .map((element) => element.injector.get(RouterLink));

    expect(links[0].urlTree.toString()).toBe('/units/1/tasks/inbox');
    expect(links.map((link) => link.state)).toEqual([
      undefined,
      {dashboardInboxPreset: 'feedback_overdue'},
    ]);
  });

  it.each([
    {role: 'Convenor', assigned: true},
    {role: 'Convenor', assigned: false},
    {role: 'Admin', assigned: false},
  ])(
    'lets $role (assigned: $assigned) view a tutor’s dashboard and return to their overview',
    async ({role, assigned}) => {
      const page = await openDashboard(role, assigned);
      if (assigned) {
        expect(getStaffWeeklySummary).toHaveBeenCalledExactlyOnceWith(1, 1);
      } else {
        expect(getStaffWeeklySummary).not.toHaveBeenCalled();
        expect(page.querySelector('f-latest-weekly-summary')).toBeNull();
      }
      expect(page.querySelector('f-ta-workload-overview')).not.toBeNull();
      expect(page.querySelector('f-task-turnaround')).not.toBeNull();
      expect(page.textContent).toContain('Moderator');
      expect(page.textContent).toContain('Overflow tasks');
      expect(page.querySelector('a[href$="/tasks/overflow"]')).toBeNull();
      const selector = await TestbedHarnessEnvironment.loader(harness.fixture).getHarness(
        MatSelectHarness,
      );
      expect(await selector.getValueText()).toBe('Myself');
      await selector.open();
      const options = await selector.getOptions();
      expect(await Promise.all(options.map((option) => option.getText()))).toEqual([
        'Myself',
        'Sam Wu',
      ]);
      await options[1].click();

      expect(await selector.getValueText()).toBe('Sam Wu');
      expect(getStaffWeeklySummary).toHaveBeenLastCalledWith(1, 7);
      expect(page.querySelector('button[aria-pressed="true"]')?.textContent).toContain('Tutor');
      expect(page.textContent).toContain('Sam Wu’s roles');
      expect(page.textContent).toContain('Overflow tutor');
      expect(page.querySelector('f-convenor')).toBeNull();
      const inboxLinks = page.querySelectorAll<HTMLAnchorElement>('f-tutor-dashboard a[href]');
      expect(inboxLinks).toHaveLength(2);
      for (const link of inboxLinks) {
        const params = new URL(link.href).searchParams;
        expect(params.get('viewAsUnitRoleId')).toBe('7');
        expect(params.get('students')).toBe('mine');
      }

      await selector.clickOptions({text: 'Myself'});
      expect(await selector.getValueText()).toBe('Myself');
      if (assigned) {
        expect(getStaffWeeklySummary).toHaveBeenLastCalledWith(1, 1);
      } else {
        expect(getStaffWeeklySummary).toHaveBeenCalledTimes(1);
        expect(page.querySelector('f-latest-weekly-summary')).toBeNull();
      }
      expect(page.querySelector('button[aria-pressed="true"]')?.textContent).toContain(role);
      expect(page.querySelector('f-convenor')).not.toBeNull();
      expect(page.textContent).toContain('Your roles');
      expect(page.querySelector('a[href*="viewAsUnitRoleId"]')).toBeNull();
    },
  );

  it('keeps a teaching convenor selected when switching dashboards', async () => {
    otherStaff.role = 'Convenor';
    unit.tutorialsCache.add(Object.assign(new Tutorial(unit), {id: 8, tutor: otherStaff.user}));
    const page = await openDashboard('Convenor');

    const selector = await TestbedHarnessEnvironment.loader(harness.fixture).getHarness(
      MatSelectHarness,
    );
    await selector.clickOptions({text: 'Sam Wu'});
    expect(page.querySelector('f-convenor')).not.toBeNull();
    const roleButton = (label: string) =>
      Array.from(page.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')).find(
        (button) => button.textContent.trim() === label,
      );
    roleButton('Tutor').click();
    harness.detectChanges();
    expect(page.querySelector('f-tutor-dashboard')).not.toBeNull();
    expect(await selector.getValueText()).toBe('Sam Wu');
    roleButton('Convenor').click();
    harness.detectChanges();
    expect(page.querySelector('f-convenor')).not.toBeNull();
    expect(
      page.querySelector('f-convenor a[href*="/tasks/inbox"]')?.getAttribute('href'),
    ).toContain('viewAsUnitRoleId=7');
  });

  it('opens the admin overview and retains the tutor view for an admin assigned as a tutor', async () => {
    TestBed.inject(UserService).currentUser.systemRole = 'Admin';
    const page = await openDashboard('Tutor');

    expect(page.querySelector('f-convenor')).not.toBeNull();
    expect(page.querySelector('button[aria-pressed="true"]')?.textContent).toContain('Admin');
    const tutor = page.querySelector<HTMLButtonElement>('button[aria-pressed="false"]');
    expect(tutor.textContent).toContain('Tutor');
    tutor.click();
    harness.detectChanges();
    expect(page.querySelector('f-weekly-timesheet')).not.toBeNull();
  });

  it.each([
    ['Tutor', true],
    ['Auditor', false],
  ] as const)('hides staff selection for %s (assigned: %s)', async (role, assigned) => {
    const page = await openDashboard(role, assigned);
    expect(page.querySelector('mat-select')).toBeNull();
    expect(page.querySelector('f-convenor')).toBeNull();
    expect(page.querySelector('a[href*="viewAsUnitRoleId"]')).toBeNull();
  });

  it('renders the convenor view and a plain moderator badge for a convenor', async () => {
    const page = await openDashboard('Convenor');

    expect(page.querySelector('button[aria-pressed="true"]')?.textContent).toContain('Convenor');
    expect(page.querySelector('f-convenor#convenor-dashboard')).not.toBeNull();
    expect(page.textContent).toContain('Moderator');
    expect(page.querySelector('a[href$="/units/1/tasks/moderation"]')?.textContent).toMatch(
      /Moderation queue\s*2/,
    );
    expect(page.querySelectorAll('button[aria-pressed]')).toHaveLength(1);
    expect(page.querySelector('f-tutor-dashboard')).toBeNull();
  });
});
