import {beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {of} from 'rxjs';
import {ProjectService, TaskService, Unit} from 'src/app/api/models/doubtfire-model';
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
        {
          provide: NotificationService,
          useValue: {getNotifications: () => of({items: [], total: 0, perPage: 20})},
        },
        {provide: ProjectService, useValue: {loadStudents: () => of([])}},
        {
          provide: TaskService,
          useValue: {
            queryTasksForTaskInbox: () =>
              of([
                {id: 1, status: 'ready_for_feedback'},
                {id: 1, status: 'ready_for_feedback'},
                {id: 2, status: 'need_help'},
              ]),
            queryTasksForMentorModeration: () => of([{id: 3}, {id: 4}]),
            getOverflowAvailableToClaimCount,
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ConvenorComponent);
    fixture.componentRef.setInput('unit', unit);
  });

  it('shows workload counts and the inbox link', () => {
    fixture.detectChanges();

    const dashboard: HTMLElement = fixture.nativeElement;
    expect(dashboard.textContent).toMatch(/Ready for feedback\s*1/);
    expect(dashboard.textContent).toMatch(/Moderation queue\s*2/);
    expect(dashboard.querySelector('f-open-inbox-button')?.textContent).not.toContain('unread');
    expect(dashboard.textContent).toMatch(/Overflow tasks available to claim\s*3/);
    expect(dashboard.querySelector('f-open-inbox-button a[href]')?.textContent).toContain(
      'Open inbox',
    );
    expect(dashboard.querySelectorAll('f-dashboard-count-card mat-card')).toHaveLength(3);
    expect(dashboard.querySelector('f-latest-weekly-summary mat-card')).toBeNull();
    expect(dashboard.querySelector('f-ta-workload-overview mat-card')).not.toBeNull();
    expect(dashboard.querySelector('f-task-turnaround mat-card')).not.toBeNull();
  });

  it('shows zero when no overflow tasks are available to claim', () => {
    getOverflowAvailableToClaimCount.mockReturnValueOnce(of(0));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toMatch(/Overflow tasks available to claim\s*0/);
  });
});
