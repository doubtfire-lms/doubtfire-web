import {GanttDate, GanttItemType, GanttView, NgxGanttComponent} from '@worktile/gantt';
import {endOfDay, endOfWeek, getUnixTime} from 'date-fns';
import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {TeachingPeriod, TeachingPeriodBreak} from 'src/app/api/models/teaching-period';
import {Unit} from 'src/app/api/models/unit';
import {DueDateGanttComponent} from './due-date-gantt.component';
import {TaskRow} from './gantt-rows';

describe('DueDateGanttComponent', () => {
  let component: DueDateGanttComponent;
  let pass: TaskDefinition;
  let credit: TaskDefinition;

  beforeEach(() => {
    const unit = new Unit();
    unit.allowFlexibleDates = true;
    unit.startDate = new Date(2027, 2, 1);
    unit.endDate = new Date(2027, 5, 25);
    pass = new TaskDefinition(unit);
    pass.id = 1;
    pass.targetGrade = 0;
    pass.startDate = unit.startDate;
    pass.targetDate = new Date(2027, 2, 7);
    pass.dueDate = new Date(2027, 2, 21);
    credit = new TaskDefinition(unit);
    credit.id = 2;
    credit.targetGrade = 1;
    credit.startDate = new Date(2027, 2, 22);
    credit.targetDate = new Date(2027, 2, 28);
    credit.dueDate = credit.targetDate;
    component = new DueDateGanttComponent();
    component.unit = unit;
    component.tasks = [pass, credit];
    component.saving = new Set();
    component.ngOnChanges();
  });

  it('shows Program dates without allowing drag, edits or resets', () => {
    component.unit.inheritedRecords = {TaskDefinition: [pass.id]};
    pass.setGradeTargetDate(1, new Date(2027, 2, 10));
    component.ngOnChanges();
    component.selectGrade(component.grades[1]);
    const [shared, local] = component.items as TaskRow[];
    const emit = vi.spyOn(component.dateChange, 'emit');

    expect(shared.draggable).toBe(false);
    expect(component.canEdit(shared, 'start')).toBe(false);
    expect(component.canEdit(shared, 'target')).toBe(false);
    expect(shared.hasOverride).toBe(true);
    component.resizeBar({item: shared}, true);
    component.reset(shared);
    expect(emit).not.toHaveBeenCalled();
    expect(local.draggable).toBe(true);
    expect(component.canEdit(local, 'start')).toBe(true);
  });

  it('uses only shared dates and deadlines when flexible dates are disabled', () => {
    component.selectGrade(component.grades[1]);
    pass.setGradeTargetDate(1, new Date(2027, 6, 1));
    credit.setGradeStartDate(1, new Date(2027, 2, 23));
    component.unit.allowFlexibleDates = false;
    component.ngOnChanges();

    expect(component.grades).toEqual([]);
    expect(component.grade).toBeUndefined();
    expect(component.showDefaultRange).toBe(false);
    expect(component.end).toBe(getUnixTime(component.unit.endDate));
    for (const row of component.items as TaskRow[]) {
      expect(row.dates).toEqual({
        start: row.task.startDate,
        target: row.task.targetDate,
        deadline: row.task.dueDate,
      });
      expect(row.overrideGrade).toBeUndefined();
      expect(row.hasOverride).toBe(false);
      expect(row.reference).toBeUndefined();
      expect(component.canEdit(row, 'deadline')).toBe(true);
    }
  });

  it.each([1, 2, 3])('shows the default range in the same row before editing grade %i', (grade) => {
    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    component.selectGrade(component.grades[grade]);
    expect(component.items.map((item) => item.id)).toEqual(['1', '2']);
    const row = component.items[0] as TaskRow;
    expect(row.children).toBeUndefined();
    expect(row.reference).toMatchObject({start: pass.startDate, target: pass.targetDate});
    expect(row.dates).toEqual({
      start: pass.startDate,
      target: pass.targetDate,
      deadline: pass.dueDate,
    });
    expect(row.inherited).toEqual({start: true, target: true});
    expect(row.hasOverride).toBe(false);
    expect(component.canEdit(row, 'start')).toBe(true);
    expect(component.canEdit(row, 'target')).toBe(true);
    expect(component.canEdit(row, 'deadline')).toBe(false);
    component.reset(row);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('fits one row per task and leaves the minimum grade editable without a duplicate range', () => {
    const {headerHeight, rowHeight} = component.chartStyles;
    expect(component.chartHeight).toBe(headerHeight + 2 * rowHeight);
    expect(component.showDefaultRange).toBe(false);
    expect((component.items[0] as TaskRow).reference).toBeUndefined();
    component.selectGrade(component.grades[1]);
    expect(component.chartHeight).toBe(headerHeight + 2 * rowHeight);
    expect(component.showDefaultRange).toBe(true);
    const row = component.items[1] as TaskRow;
    expect(row.reference).toBeUndefined();
    expect(component.canEdit(row, 'deadline')).toBe(true);
  });

  it.each([0, 1, 2, 3])('shows every task and routes date edits at viewing grade %i', (grade) => {
    const tasks = component.grades.map(({value}) => {
      const task = new TaskDefinition(component.unit);
      task.id = value + 1;
      task.targetGrade = value;
      task.startDate = pass.startDate;
      task.targetDate = pass.targetDate;
      task.dueDate = pass.dueDate;
      return task;
    });
    component.tasks = tasks;
    component.selectGrade(component.grades[grade]);
    expect(component.items.map((item) => item.id)).toEqual(['1', '2', '3', '4']);

    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    for (const item of component.items) {
      const row = item as TaskRow;
      const higher = grade > row.task.targetGrade;
      const editGrade = higher ? component.grade : undefined;
      expect(component.canEdit(row, 'deadline')).toBe(!higher);
      expect(!!row.reference).toBe(higher);
      const start = new Date(2027, 2, 2);
      const target = new Date(2027, 2, 8);
      row.start = getUnixTime(start);
      component.resizeBar({item: row}, true);
      expect(onChange).toHaveBeenLastCalledWith({
        task: row.task,
        grade: editGrade,
        field: 'start',
        value: start,
      });
      component.setDate(row, 'target', target);
      expect(onChange).toHaveBeenLastCalledWith({
        task: row.task,
        grade: editGrade,
        field: 'target',
        value: target,
      });
    }
    expect(onChange).toHaveBeenCalledTimes(8);
  });

  it('ignores lower-grade overrides and leaves higher-grade overrides intact', () => {
    credit.targetGrade = 2;
    credit.setGradeStartDate(1, new Date(2027, 2, 23));
    credit.setGradeTargetDate(3, new Date(2027, 2, 26));
    component.selectGrade(component.grades[1]);
    const row = component.items[1] as TaskRow;
    expect(row.dates.start).toEqual(credit.startDate);
    expect(row.hasOverride).toBe(false);
    expect(row.reference).toBeUndefined();
    component.selectGrade(component.grades[3]);
    expect((component.items[1] as TaskRow).dates.target).toEqual(credit.gradeTargetDate(3));
  });

  it('uses the selected grade’s overrides independently and keeps the defaults for comparison', () => {
    const target = new Date(2027, 2, 9);
    const start = new Date(2027, 2, 3);
    pass.setGradeTargetDate(1, target);
    pass.setGradeStartDate(2, start);
    component.selectGrade(component.grades[1]);
    expect(component.items[0]).toMatchObject({
      reference: {start: pass.startDate, target: pass.targetDate},
      dates: {start: pass.startDate, target, deadline: pass.dueDate},
      hasOverride: true,
      inherited: {start: true, target: false},
    });
    component.selectGrade(component.grades[2]);
    expect(component.items[0]).toMatchObject({
      reference: {start: pass.startDate, target: pass.targetDate},
      dates: {start, target: pass.targetDate},
      inherited: {start: false, target: true},
    });
    component.selectGrade(component.grades[0]);
    expect(component.items[0]).toMatchObject({
      dates: {start: pass.startDate, target: pass.targetDate},
    });
  });

  it('emits a Credit edit on a Pass task without changing the shared deadline or defaults', () => {
    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    component.selectGrade(component.grades[1]);
    const row = component.items[0] as TaskRow;
    const date = new Date(2027, 2, 10);
    component.setDate(row, 'deadline', date);
    component.setDate(row, 'target', date);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith({
      task: pass,
      grade: component.grade,
      field: 'target',
      value: date,
    });
    expect(pass.targetDate).toEqual(new Date(2027, 2, 7));
    expect(pass.dueDate).toEqual(new Date(2027, 2, 21));
  });

  it('keeps zoom across scales and preserves daily snapping at every width', () => {
    expect(component.viewOptions().unitWidth).toBe(20);
    component.setZoom(0);
    expect(component.viewOptions().unitWidth).toBe(10);
    component.setScale('days');
    expect(component.viewOptions().unitWidth).toBe(20);
    component.setZoom(component.defaultZoom);
    expect(component.viewOptions().unitWidth).toBe(40);
    component.setZoom(component.zoomLevels.length - 1);
    expect(component.viewOptions().unitWidth).toBe(80);
    component.setScale('weeks');
    expect(component.viewOptions().unitWidth).toBe(40);
    expect(component.viewOptions().precisionUnit).toBe('day');
    component.setZoom(component.defaultZoom);
    expect(component.viewOptions().unitWidth).toBe(20);
  });

  it('keeps late deadlines and grade overrides in the fitted range', () => {
    expect(component.fitEnd).toBe(getUnixTime(component.unit.endDate));
    component.unit.lastTeachingDate = new Date(2027, 4, 28);
    pass.dueDate = new Date(2027, 4, 30);
    component.ngOnChanges();
    expect(component.fitEnd).toBe(getUnixTime(pass.dueDate));
    const later = new Date(2027, 5, 4);
    pass.setGradeTargetDate(1, later);
    component.ngOnChanges();
    expect(component.fitEnd).toBe(getUnixTime(later));
    expect(component.end).toBe(getUnixTime(component.unit.endDate));
  });

  it('fits teaching weeks to the visible timeline and releases fit on manual zoom', () => {
    component.unit.teachingPeriod = new TeachingPeriod();
    component.unit.teachingPeriod.lastTeachingDate = new Date(2027, 4, 28);
    component.ngOnChanges();
    const viewport = {clientWidth: 1153, scrollLeft: 360};
    const disconnect = vi.fn();
    let resize: () => void;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
    try {
      vi.spyOn(component, 'formatView').mockReturnValue(undefined);
      component.chart = {
        element: {querySelector: () => viewport},
        view: {
          start: new GanttDate(component.unit.startDate),
          end: new GanttDate(component.unit.endDate),
          rangeEndOf: (date: GanttDate) => new GanttDate(endOfWeek(date.value, {weekStartsOn: 1})),
        },
        detectChanges: vi.fn(),
      } as unknown as NgxGanttComponent;
      component.zoomToFit();
      expect(viewport.scrollLeft).toBe(0);
      expect(component.zoomPercent).toBe(63);
      expect(component.zoomOutIndex).toBe(0);
      expect(component.zoomInIndex).toBe(1);
      expect(component.viewOptions().unitWidth * 90.5 + 8).toBeLessThanOrEqual(1153);

      viewport.clientWidth = 1387;
      resize();
      expect(component.zoomPercent).toBe(76);
      expect(component.zoomOutIndex).toBe(1);
      expect(component.zoomInIndex).toBe(2);
      viewport.clientWidth = 1820;
      resize();
      expect(component.zoomPercent).toBe(100);
      component.setScale('days');
      expect(component.viewOptions().unitWidth).toBe(20);
      expect(component.zoomPercent).toBe(50);
      component.setZoom(component.zoomInIndex);
      expect(disconnect).toHaveBeenCalledOnce();
      expect(component.fitting).toBe(false);
      expect(component.zoomPercent).toBe(70);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it.each([10, 14, 20, 40, 80])(
    'centres dates and the feedback clock under their day labels at %i pixels per day',
    (unitWidth) => {
      const view = {start: new GanttDate(pass.startDate), unitWidth} as GanttView;
      expect(component.position(pass.startDate, view)).toBe(0.5 * unitWidth);
      expect(component.position(pass.targetDate, view)).toBe(6.5 * unitWidth);
      expect(component.position(pass.dueDate, view)).toBe(20.5 * unitWidth);
    },
  );

  it.each([0, 1])('saves a whole-bar move once at viewing grade %i', (grade) => {
    component.selectGrade(component.grades[grade]);
    const item = component.items[0] as TaskRow;
    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    const start = new Date(2027, 2, 3);
    const target = new Date(2027, 2, 9);
    item.start = getUnixTime(start);
    item.end = getUnixTime(endOfDay(target));
    component.resizeBar({item}, false);
    expect(onChange).not.toHaveBeenCalled();
    component.resizeBar({item}, true);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      task: pass,
      grade: grade === 0 ? undefined : component.grade,
      field: 'range',
      value: {start, target},
    });
    expect(item.dates.deadline).toEqual(pass.dueDate);
  });

  it('preserves the duration when a move reaches the feedback deadline', () => {
    const item = component.items[0] as TaskRow;
    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    item.start = getUnixTime(new Date(2027, 2, 18));
    item.end = getUnixTime(new Date(2027, 2, 24));
    component.resizeBar({item}, true);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      task: pass,
      grade: undefined,
      field: 'range',
      value: {start: new Date(2027, 2, 15), target: pass.dueDate},
    });
  });

  it.each([10, 14, 20, 40, 80])(
    'snaps both handles and the clock to the nearest day at %i px',
    (unitWidth) => {
      const view = {
        start: new GanttDate(pass.startDate),
        end: new GanttDate(component.unit.endDate),
        unitWidth,
      } as GanttView;
      const row = component.items[0] as TaskRow;
      const dayOfMonth = {start: 2, target: 7, deadline: 21};
      for (const field of ['start', 'target', 'deadline'] as const) {
        const original = new Date(2027, 2, dayOfMonth[field]);
        const snap = (days: number) =>
          component.snappedDate(row, field, original, days * unitWidth, view);
        expect(snap(-0.49)).toEqual(original);
        expect(snap(0.49)).toEqual(original);
        expect(snap(-0.51)).toEqual(new Date(2027, 2, original.getDate() - 1));
        expect(snap(0.51)).toEqual(new Date(2027, 2, original.getDate() + 1));
      }
      expect(component.snappedDate(row, 'start', pass.startDate, -100, view)).toEqual(
        pass.startDate,
      );
      expect(component.snappedDate(row, 'target', pass.targetDate, -8 * unitWidth, view)).toEqual(
        pass.startDate,
      );
      expect(component.snappedDate(row, 'target', pass.targetDate, 20 * unitWidth, view)).toEqual(
        pass.dueDate,
      );
    },
  );

  it.each(['start', 'target'] as const)('saves only the resized %s on release', (field) => {
    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    component.selectGrade(component.grades[1]);
    const item = component.items[0] as TaskRow;
    expect(item.type).toBe(GanttItemType.bar);
    expect(component.baselineItems[0].row).toBe(item);
    const value = new Date(2027, 2, field === 'start' ? 3 : 10);
    item.start = getUnixTime(field === 'start' ? value : pass.startDate);
    item.end = getUnixTime(endOfDay(field === 'target' ? value : pass.targetDate));
    component.resizeBar({item}, false);
    expect(onChange).not.toHaveBeenCalled();
    component.resizeBar({item}, true);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      task: pass,
      grade: component.grade,
      field,
      value,
    });
    expect(item.reference).toMatchObject({start: pass.startDate, target: pass.targetDate});
  });

  it('limits the resized target to the shared feedback deadline', () => {
    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    const item = component.items[0];
    item.end = getUnixTime(new Date(2027, 2, 23));
    component.resizeBar({item}, true);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      task: pass,
      grade: undefined,
      field: 'target',
      value: pass.dueDate,
    });
  });

  it('keeps legacy minimum-grade overrides separate from the editable defaults', () => {
    const start = new Date(2027, 2, 23);
    credit.setGradeStartDate(1, start);
    component.selectGrade(component.grades[1]);
    const row = component.items[1] as TaskRow;
    expect(row.dates.start).toEqual(credit.startDate);
    expect(row.reference.start).toEqual(start);
    const onChange = vi.fn();
    component.dateChange.subscribe(onChange);
    component.reset(row);
    expect(onChange).toHaveBeenCalledWith({
      task: credit,
      grade: component.grade,
      field: 'reset',
      value: null,
    });
  });

  it('ends the break on the last day off, even across daylight saving', () => {
    const period = new TeachingPeriod();
    const teachingBreak = new TeachingPeriodBreak();
    teachingBreak.id = 3;
    teachingBreak.startDate = new Date(2027, 2, 29);
    teachingBreak.numberOfDays = 7;
    period.breaksCache.add(teachingBreak);
    component.unit.teachingPeriod = period;
    component.ngOnChanges();
    expect(component.items[2]).toMatchObject({
      id: 'break-3',
      start: new Date(2027, 2, 29),
      end: new Date(2027, 3, 4),
    });
  });
});
