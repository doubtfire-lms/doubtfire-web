import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Subject, of} from 'rxjs';
import {User} from 'src/app/api/models/doubtfire-model';
import {TaWorkloadOverviewComponent} from './ta-workload-overview.component';

describe('TaWorkloadOverviewComponent', () => {
  const alex = {id: 1, name: 'Alex'};
  const sam = {id: 2, name: 'Sam'};
  const staff = [alex, sam].map((user) => ({role: 'Tutor', user}));
  let fixture: ComponentFixture<TaWorkloadOverviewComponent>;
  let page: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaWorkloadOverviewComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TaWorkloadOverviewComponent);
    page = fixture.nativeElement;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function rows(): string[][] {
    return Array.from(page.querySelectorAll('tbody tr'), (row) =>
      Array.from(row.querySelectorAll('th, td'), (cell) => cell.textContent.trim()),
    );
  }

  it('keeps the same fixed-height region when the skeleton is replaced by TA rows', () => {
    const request = new Subject();
    fixture.componentRef.setInput('unit', {staff, getTaWorkload: () => request});
    fixture.detectChanges();

    const region = page.querySelector<HTMLElement>('[aria-label="Weekly TA workload"]');
    expect(region.classList.contains('h-120')).toBe(true);
    expect(region.querySelector('[role="status"]')?.textContent).toContain('Loading TA workload');
    expect(region.querySelectorAll('tbody tr[aria-hidden="true"]')).toHaveLength(11);
    expect(region.querySelectorAll('ngx-skeleton-loader')).toHaveLength(44);

    request.next([]);
    fixture.detectChanges();

    expect(page.querySelector('[aria-label="Weekly TA workload"]')).toBe(region);
    expect(region.tabIndex).toBe(0);
    expect(region.querySelector('ngx-skeleton-loader')).toBeNull();
    expect(rows()).toHaveLength(staff.length);
  });

  it('keeps the workload area in place for an empty unit and a failed week change', () => {
    const request = new Subject();
    fixture.componentRef.setInput('unit', {
      staff: [],
      startDate: new Date(2020, 0, 1),
      getTaWorkload: vi.fn().mockReturnValueOnce(of([])).mockReturnValue(request),
    });
    fixture.detectChanges();

    const region = page.querySelector('[aria-label="Weekly TA workload"]');
    expect(region.textContent).toContain('No teaching assistants in this unit.');
    page.querySelector<HTMLButtonElement>('button[aria-label="Previous week"]').click();
    fixture.detectChanges();
    expect(region.querySelector('ngx-skeleton-loader')).not.toBeNull();

    request.error(new Error('unavailable'));
    fixture.detectChanges();
    expect(region.querySelector('[role="alert"]')).not.toBeNull();
    expect(region.querySelector('ngx-skeleton-loader')).toBeNull();
  });

  it('matches weekly totals to current TAs and calculates their averages', () => {
    const workload = [
      {user_id: sam.id, minutes: 8, students_marked: 1},
      {user_id: alex.id, minutes: 30, students_marked: 2},
      {user_id: 3, minutes: 10, students_marked: 2},
      {user_id: 4, minutes: 15, students_marked: 3},
    ];
    fixture.componentRef.setInput('unit', {
      staff: [
        ...staff,
        {role: 'Tutor', user: {id: 3, name: 'Kim'}, observerOnly: true},
        {role: 'Convenor', user: {id: 4, name: 'Pat'}},
      ],
      getTaWorkload: () => of(workload),
    });
    fixture.detectChanges();

    expect(rows()).toEqual([
      ['Alex', '0h 30m', '2', '15 min'],
      ['Sam', '0h 8m', '1', '8 min'],
    ]);
  });

  it('shows inactive TAs with zero totals and no average', () => {
    fixture.componentRef.setInput('unit', {staff, getTaWorkload: () => of([])});
    fixture.detectChanges();

    expect(rows()).toEqual([
      ['Alex', '0h 0m', '0', '—'],
      ['Sam', '0h 0m', '0', '—'],
    ]);
  });

  it('navigates between the current week and the week containing the unit start', () => {
    vi.useFakeTimers({toFake: ['Date']});
    vi.setSystemTime(new Date(2026, 10, 20, 12));
    const getTaWorkload = vi.fn(() => of([]));
    fixture.componentRef.setInput('unit', {
      staff,
      startDate: new Date(2026, 10, 11),
      getTaWorkload,
    });
    fixture.detectChanges();

    const previous = page.querySelector<HTMLButtonElement>('button[aria-label="Previous week"]');
    const next = page.querySelector<HTMLButtonElement>('button[aria-label="Next week"]');
    const dates = page.querySelector('mat-card-subtitle');
    expect(dates.textContent.trim()).toBe('16 Nov 2026 – 22 Nov 2026');
    expect(next.disabled).toBe(true);
    expect(previous.disabled).toBe(false);

    previous.click();
    fixture.detectChanges();
    expect(dates.textContent.trim()).toBe('9 Nov 2026 – 15 Nov 2026');
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(false);

    next.click();
    fixture.detectChanges();
    expect(dates.textContent.trim()).toBe('16 Nov 2026 – 22 Nov 2026');
    expect(next.disabled).toBe(true);
    const currentWeek = [new Date(2026, 10, 16), User.browserTimezone];
    expect(getTaWorkload.mock.calls).toEqual([
      currentWeek,
      [new Date(2026, 10, 9), User.browserTimezone],
      currentWeek,
    ]);
  });
});
