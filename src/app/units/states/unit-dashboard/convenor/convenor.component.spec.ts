import {beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {of} from 'rxjs';
import {ProjectService, TaskService, Unit, UserService} from 'src/app/api/models/doubtfire-model';
import {NotificationService} from 'src/app/api/services/notification.service';
import {ConvenorComponent} from './convenor.component';

describe('ConvenorComponent', () => {
  let fixture: ComponentFixture<ConvenorComponent>;
  const getOverflowAvailableToClaimCount = vi.fn(() => of(3));

  beforeEach(async () => {
    getOverflowAvailableToClaimCount.mockClear();
    const unit = Object.assign(new Unit(), {id: 1});
    vi.spyOn(unit, 'getUserMarkingSessions').mockReturnValue(of([]));
    vi.spyOn(unit, 'getTaskTurnaround').mockReturnValue(of({unit_id: 1, task_definitions: []}));

    await TestBed.configureTestingModule({
      imports: [ConvenorComponent],
      providers: [
        provideRouter([]),
        {provide: UserService, useValue: {currentUser: {id: 10}}},
        {provide: NotificationService, useValue: {getStaffWeeklySummary: () => of(null)}},
        {provide: ProjectService, useValue: {loadStudents: () => of([])}},
        {
          provide: TaskService,
          useValue: {
            queryTasksForTaskInbox: () =>
              of([
                {id: 1, status: 'ready_for_feedback'},
                {id: 1, status: 'ready_for_feedback'},
                {id: 2, status: 'need_help'},
                {id: 3, status: 'discuss', numNewComments: 1},
                {id: 4, status: 'complete', pinned: true},
              ]),
            queryTasksForMentorModeration: () => of([{id: 3}, {id: 4}]),
            getOverflowAvailableToClaimCount,
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ConvenorComponent);
    fixture.componentRef.setInput('unit', unit);
    fixture.componentRef.setInput('canMarkOverflowTasks', true);
    fixture.componentRef.setInput('summaryRoleId', 1);
  });

  it('links each workload card to its inbox or queue', () => {
    fixture.detectChanges();

    const dashboard: HTMLElement = fixture.nativeElement;
    const feedback = dashboard.querySelector('a[href*="/tasks/inbox"]');
    expect(feedback?.textContent).toMatch(/Awaiting feedback\s*4/);
    expect(dashboard.querySelectorAll('a[href*="/tasks/inbox"]')).toHaveLength(1);
    expect(feedback?.getAttribute('href')).toContain('students=all');
    const moderation = dashboard.querySelector(
      'a[href$="/tasks/moderation"] f-dashboard-count-card',
    );
    const overflow = dashboard.querySelector('a[href$="/tasks/overflow"] f-dashboard-count-card');
    expect(moderation?.textContent).toMatch(/Moderation queue\s*2/);
    expect(overflow?.textContent).toMatch(/Overflow tasks\s*3/);
    expect(dashboard.textContent).not.toContain('unread');
    expect(dashboard.querySelectorAll('f-dashboard-count-card mat-card')).toHaveLength(3);
    expect(dashboard.querySelector('f-latest-weekly-summary mat-card')).toBeNull();
    expect(dashboard.querySelector('f-ta-workload-overview mat-card')).not.toBeNull();
    expect(dashboard.querySelector('f-task-turnaround mat-card')).not.toBeNull();
  });

  it('shows the overflow count without a queue link when the viewer cannot mark overflow tasks', () => {
    fixture.componentRef.setInput('canMarkOverflowTasks', false);
    fixture.detectChanges();

    const dashboard: HTMLElement = fixture.nativeElement;
    expect(dashboard.textContent).toMatch(/Overflow tasks\s*3/);
    expect(dashboard.querySelector('a[href$="/tasks/overflow"]')).toBeNull();
    expect(dashboard.querySelector('a[href$="/tasks/moderation"]')).not.toBeNull();
  });

  it('shows zero when no overflow tasks are available to claim', () => {
    getOverflowAvailableToClaimCount.mockReturnValueOnce(of(0));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toMatch(/Overflow tasks\s*0/);
  });

  it('counts and opens the selected staff member’s inbox when viewing as another convenor', () => {
    const inbox = vi.spyOn(TestBed.inject(TaskService), 'queryTasksForTaskInbox');
    fixture.componentRef.setInput('viewAsUnitRoleId', 7);
    fixture.detectChanges();

    expect(inbox).toHaveBeenCalledWith(fixture.componentInstance.unit, undefined, true, 7);
    const link = fixture.nativeElement.querySelector('a[href*="/tasks/inbox"]');
    expect(link.getAttribute('href')).toContain('viewAsUnitRoleId=7');
    expect(link.getAttribute('href')).toContain('students=mine');
  });
});
