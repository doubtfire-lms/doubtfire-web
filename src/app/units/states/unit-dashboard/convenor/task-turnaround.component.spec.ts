import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Subject, of} from 'rxjs';
import {TaskTurnaroundComponent} from './task-turnaround.component';

describe('TaskTurnaroundComponent', () => {
  let fixture: ComponentFixture<TaskTurnaroundComponent>;
  let page: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({imports: [TaskTurnaroundComponent]}).compileComponents();
    fixture = TestBed.createComponent(TaskTurnaroundComponent);
    page = fixture.nativeElement;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function task(id: number, wait: number | null, marking: number | null) {
    return {
      task_definition_id: id,
      abbreviation: `P${id}`,
      feedback_wait: {average_seconds: wait},
      estimated_marking_time: {average_seconds: marking},
    };
  }

  function show(tasks: ReturnType<typeof task>[], grades: number[] = []) {
    fixture.componentRef.setInput('unit', {
      taskDef: (id: number) => ({targetGrade: grades[id], name: `Exercise ${id}`}),
      getTaskTurnaround: () => of({task_definitions: tasks}),
    });
    fixture.detectChanges();
  }

  it('orders task codes by grade, then naturally within each grade', () => {
    const codes = ['HD1', 'Case study', 'P10', 'D2', 'P2', 'Other'];
    show(
      codes.map((abbreviation, id) => ({...task(id, 60, null), abbreviation})),
      [3, 1, 0, 2, 0],
    );
    const labels = Array.from(page.querySelectorAll('tbody f-task-badge'), (badge) =>
      badge.getAttribute('title'),
    );
    expect(labels).toEqual(['P2', 'P10', 'Case study', 'D2', 'HD1', 'Other']);
  });

  it('shows the current badge and task name, falling back to the report code for a missing definition', () => {
    fixture.componentRef.setInput('unit', {
      taskDef: (id: number) =>
        id === 1 ? {abbreviation: 'P1a', name: 'Reading a file', targetGrade: 0} : undefined,
      getTaskTurnaround: () => of({task_definitions: [task(1, 60, 30), task(2, 120, 45)]}),
    });
    fixture.detectChanges();

    const badges = Array.from(page.querySelectorAll('tbody f-task-badge'), (badge) =>
      badge.textContent.trim(),
    );
    expect(badges).toEqual(['P1a', 'P2']);
    expect(page.querySelector('tbody th')?.textContent).toContain('Reading a file');
  });

  it('keeps zero and partially measured tasks and hides unmeasured tasks', () => {
    show([task(1, null, null), task(2, 0, null), task(3, null, 3600), task(4, 93780, null)]);
    const rows = Array.from(page.querySelectorAll('tbody tr'), (row) =>
      Array.from(row.querySelectorAll('th span, td'), (cell) => cell.textContent.trim()),
    );
    expect(rows).toEqual([
      ['Exercise 2', '0d 0h 0m', '—'],
      ['Exercise 3', '—', '60 min'],
      ['Exercise 4', '1d 2h 3m', '—'],
    ]);
  });

  it('replaces the skeleton rows with the report in the same fixed-height region', () => {
    const request = new Subject();
    fixture.componentRef.setInput('unit', {
      taskDef: () => undefined,
      getTaskTurnaround: () => request,
    });
    fixture.detectChanges();

    const selector = '[aria-label="Task turnaround by task definition"]';
    const region = page.querySelector<HTMLElement>(selector);
    expect(region.classList.contains('h-120')).toBe(true);
    expect(region.hasAttribute('tabindex')).toBe(false);
    expect(region.querySelector('table')?.getAttribute('aria-busy')).toBe('true');
    expect(region.querySelectorAll('tbody tr[aria-hidden="true"]')).toHaveLength(8);
    expect(region.querySelectorAll('ngx-skeleton-loader')).toHaveLength(32);

    request.next({task_definitions: [task(1, 60, 30)]});
    fixture.detectChanges();

    expect(page.querySelector(selector)).toBe(region);
    expect(region.tabIndex).toBe(0);
    expect(region.querySelector('table')?.getAttribute('aria-busy')).toBe('false');
    expect(region.querySelector('ngx-skeleton-loader')).toBeNull();
    expect(region.querySelector('tbody th')?.textContent).toContain('P1');
  });

  it('keeps all tasks in the keyboard-accessible scroll region', () => {
    show(Array.from({length: 12}, (_, i) => task(i + 1, 60, 30)));
    const region = page.querySelector<HTMLElement>(
      '[aria-label="Task turnaround by task definition"]',
    );
    expect(region.tabIndex).toBe(0);
    expect(region.classList.contains('overflow-auto')).toBe(true);
    expect(region.querySelectorAll('tbody tr')).toHaveLength(12);
  });

  it('shows an empty state when all averages are missing', () => {
    show([task(1, null, null)]);
    expect(page.textContent).toContain('No task turnaround data yet.');
    expect(page.querySelector('table')).toBeNull();
  });

  it('keeps the skeleton while the cache is populated and stops requesting after success', () => {
    vi.useFakeTimers();
    const getTaskTurnaround = vi
      .fn()
      .mockReturnValueOnce(of({task_definitions: null}))
      .mockReturnValue(of({task_definitions: [task(1, 60, 30)]}));
    fixture.componentRef.setInput('unit', {taskDef: () => undefined, getTaskTurnaround});
    fixture.detectChanges();
    expect(page.querySelector('[role="status"]')).not.toBeNull();
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(page.querySelector('tbody th')?.textContent).toContain('P1');
    vi.advanceTimersByTime(10_000);
    expect(getTaskTurnaround).toHaveBeenCalledTimes(2);
  });

  it('cancels pending requests when switching units and treats an empty report as final', () => {
    vi.useFakeTimers();
    const pending = vi.fn(() => of({task_definitions: null}));
    fixture.componentRef.setInput('unit', {getTaskTurnaround: pending});
    fixture.detectChanges();
    const ready = vi.fn(() => of({task_definitions: []}));
    fixture.componentRef.setInput('unit', {getTaskTurnaround: ready});
    fixture.detectChanges();
    vi.advanceTimersByTime(5000);
    expect(pending).toHaveBeenCalledOnce();
    expect(ready).toHaveBeenCalledOnce();
    expect(page.textContent).toContain('No task turnaround data yet.');
  });

  it('stops polling and shows an error when a report never becomes ready', () => {
    vi.useFakeTimers();
    const getTaskTurnaround = vi.fn(() => of({task_definitions: null}));
    fixture.componentRef.setInput('unit', {getTaskTurnaround});
    fixture.detectChanges();
    vi.advanceTimersByTime(60_000);
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')).not.toBeNull();
    vi.advanceTimersByTime(10_000);
    expect(getTaskTurnaround).toHaveBeenCalledTimes(31);
  });

  it('shows loading and request failure separately', () => {
    const request = new Subject();
    fixture.componentRef.setInput('unit', {getTaskTurnaround: () => request});
    fixture.detectChanges();
    expect(page.querySelector('[role="status"]')).not.toBeNull();
    request.error(new Error('unavailable'));
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')).not.toBeNull();
    expect(page.querySelector('ngx-skeleton-loader')).toBeNull();
  });
});
