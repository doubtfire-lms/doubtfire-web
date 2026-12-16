import {
  GanttBaselineItem,
  GanttDate,
  GanttDragEvent,
  GanttItem,
  GanttItemType,
  GanttView,
  GanttViewOptions,
  GanttViewType,
  NgxGanttComponent,
} from '@worktile/gantt';
import {addDays, differenceInCalendarDays, getUnixTime, isSameDay, startOfDay} from 'date-fns';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild,
  signal,
} from '@angular/core';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {GradeDefinition, Unit} from 'src/app/api/models/unit';

type TimelineScale = 'weeks' | 'days';
type DateField = 'start' | 'target' | 'deadline';

export type TaskDateChange = {
  task: TaskDefinition;
  grade?: GradeDefinition;
} & (
  | {field: DateField | 'reset'; value: Date | null}
  | {field: 'range'; value: {start: Date; target: Date}}
);

export interface TaskRow extends GanttItem {
  overrideGrade?: GradeDefinition;
  hasOverride: boolean;
  task: TaskDefinition;
  dates: Record<DateField, Date | null>;
  inherited: {start: boolean; target: boolean};
  reference?: {start: Date; target: Date; label: string};
}

@Component({
  selector: 'f-due-date-gantt',
  templateUrl: './due-date-gantt.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DueDateGanttComponent implements OnChanges, OnDestroy {
  @Input() unit: Unit;
  @Input() tasks: TaskDefinition[];
  @Input() saving: Set<number>;
  @Output() dateChange: EventEmitter<TaskDateChange> = new EventEmitter();
  private gantt?: NgxGanttComponent;

  // Worktile emits viewChange on scale changes, but not when the chart first mounts.
  @ViewChild(NgxGanttComponent)
  set chart(chart: NgxGanttComponent | undefined) {
    this.fitObserver?.disconnect();
    this.gantt = chart;
    if (chart) {
      this.formatView(chart.view);
      chart.detectChanges();
      if (this.fitObserver) {
        this.zoomToFit();
      }
    }
  }

  readonly fields = [
    {key: 'start', label: 'Start', icon: 'hourglass_empty'},
    {key: 'target', label: 'Target', icon: 'hourglass_bottom'},
    {key: 'deadline', label: 'Feedback deadline', icon: 'hourglass_full'},
  ] as const;
  readonly viewType = GanttViewType.day;
  readonly chartStyles = {headerHeight: 60, rowHeight: 36, barHeight: 22};
  showDefaultRange: boolean;
  showDatesColumn = true;
  readonly dayWidths = {weeks: 20, days: 40};
  readonly zoomLevels = [50, 70, 80, 100, 125, 150, 200];
  readonly defaultZoom = this.zoomLevels.indexOf(100);
  scale: TimelineScale = 'weeks';
  private fitObserver?: ResizeObserver;
  private firstVisibleDay?: number;
  readonly viewOptions = signal<GanttViewOptions>({
    precisionUnit: 'day',
    unitWidth: this.dayWidths[this.scale],
    dragTooltipFormat: 'MMM dd',
  });
  grades: GradeDefinition[];
  grade: GradeDefinition;
  items: GanttItem[] = [];
  baselineItems: (GanttBaselineItem & {row: TaskRow})[] = [];
  start: number;
  end: number;
  fitEnd: number;
  private grip?: {
    field: 'start' | 'target';
    viewport: HTMLElement;
    originX: number;
    clientX: number;
  };
  protected deadlineDrag?: {row: TaskRow; pointerId: number; x: number; original: Date};
  protected preview?: {row: TaskRow; dates: Partial<Record<DateField, Date>>};

  ngOnChanges(): void {
    this.grades = this.unit.gradeDefinitions.filter((grade) => grade.value >= 0);
    this.grade = this.grades.find((grade) => grade.value === this.grade?.value) ?? this.grades[0];
    this.buildRows();
  }

  selectGrade(grade: GradeDefinition): void {
    this.grade = grade;
    this.buildRows();
  }

  ngOnDestroy(): void {
    this.fitObserver?.disconnect();
  }

  get fitting(): boolean {
    return !!this.fitObserver;
  }

  get zoomPercent(): number {
    return Math.round((100 * this.viewOptions().unitWidth) / this.dayWidths[this.scale]);
  }

  get zoomOutIndex(): number {
    return this.zoomLevels.filter((level) => level < this.zoomPercent).length - 1;
  }

  get zoomInIndex(): number {
    return this.zoomLevels.findIndex((level) => level > this.zoomPercent);
  }

  private get viewport(): HTMLElement | undefined {
    return this.gantt?.element.querySelector<HTMLElement>('.gantt-main-container');
  }

  zoomToFit(): void {
    const viewport = this.viewport;
    if (!viewport) {
      return;
    }
    this.fitObserver ??= new ResizeObserver(() => this.fitTimeline());
    this.fitObserver.observe(viewport);
    this.fitTimeline();
  }

  private fitTimeline(): void {
    const viewport = this.viewport;
    const clockRadius = 9; // 16px clock at its 110% hover size.
    if (!this.fitting || !viewport || viewport.clientWidth <= clockRadius) {
      return;
    }
    // On entry the current view can still include the post-teaching weeks.
    // Use Worktile's week boundaries and the space left after the table.
    const view = this.gantt.view;
    const lastDay = view.rangeEndOf(new GanttDate(this.fitEnd)).value;
    const days = differenceInCalendarDays(lastDay, view.start.value) + 1;
    // Allow room for the clock when a deadline lands on the final Sunday.
    const width = viewport.clientWidth;
    const unitWidth = Math.min(width / days, (width - clockRadius) / (days - 0.5));
    viewport.scrollLeft = 0;
    if (unitWidth !== this.viewOptions().unitWidth || !isSameDay(lastDay, view.end.value)) {
      this.updateTimelineWidth(unitWidth);
    }
  }

  setScale(scale: TimelineScale): void {
    const zoom = this.zoomPercent;
    this.scale = scale;
    this.updateTimelineWidth(
      this.fitting ? this.viewOptions().unitWidth : (this.dayWidths[scale] * zoom) / 100,
    );
  }

  setZoom(index: number): void {
    if (index < 0 || index >= this.zoomLevels.length) {
      return;
    }
    this.fitObserver?.disconnect();
    this.fitObserver = undefined;
    this.updateTimelineWidth((this.dayWidths[this.scale] * this.zoomLevels[index]) / 100);
  }

  private updateTimelineWidth(unitWidth: number): void {
    const viewport = this.viewport;
    if (viewport) {
      this.firstVisibleDay = viewport.scrollLeft / this.viewOptions().unitWidth;
    }
    this.viewOptions.update((options) => ({...options, unitWidth}));
  }

  get chartHeight(): number {
    return this.chartStyles.headerHeight + this.items.length * this.chartStyles.rowHeight;
  }

  private buildRows(): void {
    this.deadlineDrag = undefined;
    this.preview = undefined;
    const breaks = (this.unit.teachingPeriod?.breaks ?? [])
      .filter((period) => period.numberOfDays > 0)
      .map((period) => ({
        id: `break-${period.id}`,
        type: GanttItemType.bar,
        draggable: false,
        linkable: false,
        title: period.label || 'Teaching break',
        start: startOfDay(period.startDate),
        end: addDays(startOfDay(period.startDate), period.numberOfDays - 1),
      }));

    const rows = this.tasks.map((task) => this.taskRow(task));
    // Anchor the extra markers to the timeline, independently of the draggable bar.
    this.baselineItems = rows.map((row) => ({id: row.id, row}));
    this.items = [...rows, ...breaks].sort((a, b) => Number(a.start) - Number(b.start));
    this.showDefaultRange = rows.some((row) => row.overrideGrade && row.reference);

    // Keep the same calendar when switching grades, including overrides outside the unit.
    const lastTeachingDate =
      this.unit.teachingPeriod?.lastTeachingDate ?? this.unit.lastTeachingDate ?? this.unit.endDate;
    const dates = [
      this.unit.startDate,
      lastTeachingDate,
      ...breaks.flatMap((period) => [period.start, period.end]),
      ...this.tasks.flatMap((task) => [
        task.startDate,
        task.targetDate,
        task.dueDate,
        ...task.gradeDueDates.flatMap((override) => [override.startDate, override.targetDueDate]),
      ]),
    ]
      .filter(Boolean)
      .map((date) => getUnixTime(date));
    const start = Math.min(...dates);
    // Fit through the last teaching week or any later scheduled work. Manual
    // zoom keeps the remaining unit dates available for scheduling.
    const fitEnd = Math.max(...dates);
    const end = Math.max(fitEnd, getUnixTime(this.unit.endDate ?? lastTeachingDate));
    if (this.start !== start || this.end !== end || this.fitEnd !== fitEnd) {
      this.start = start;
      this.end = end;
      this.fitEnd = fitEnd;
      // Worktile recreates its view when the options object changes.
      this.viewOptions.update((options) => ({...options}));
    }
  }

  private taskRow(task: TaskDefinition): TaskRow {
    const grade = this.grade.value;
    // Only a grade above the task's minimum gets its own editable dates.
    const overrideGrade = grade > task.targetGrade ? this.grade : undefined;
    const startOverride = grade >= task.targetGrade ? task.gradeStartDate(grade) : null;
    const targetOverride = grade >= task.targetGrade ? task.gradeTargetDate(grade) : null;
    const defaults = {start: task.startDate, target: task.targetDate};
    const gradeDates = {
      start: startOverride ?? defaults.start,
      target: targetOverride ?? defaults.target,
    };
    const hasOverride = grade > 0 && !!(startOverride || targetOverride);
    const dates = overrideGrade ? gradeDates : defaults;
    const row: TaskRow = {
      id: String(task.id),
      title: `${task.abbreviation} ${task.name}`,
      type: GanttItemType.bar,
      draggable: !!(dates.start && dates.target),
      color: '#075985',
      // Worktile measures whole days. Inset the visible bar by half a day at
      // either end, keeping a grab area even when both dates coincide.
      barStyle: {
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'max(14px, calc(100% - var(--day-width)))',
      },
      linkable: false,
      task,
      dates: {...dates, deadline: task.dueDate},
      start: dates.start,
      end: dates.target,
      overrideGrade,
      inherited: {
        start: !!overrideGrade && !startOverride,
        target: !!overrideGrade && !targetOverride,
      },
      hasOverride,
    };
    if (overrideGrade) {
      if (defaults.start && defaults.target) {
        row.reference = {...defaults, label: 'Default dates'};
      }
    } else if (hasOverride) {
      // Older tasks can have a separate override at their own minimum grade.
      row.reference = {...gradeDates, label: `${this.grade.label} override`};
    }
    return row;
  }

  formatView(view: GanttView): void {
    // Both scales use Worktile's day view. Changing just the unit width refreshes
    // the header but leaves the native bars at their previous pixel positions.
    this.gantt?.computeRefs();
    const weekly = this.scale === 'weeks' || view.unitWidth < 8;
    this.formatDayTicks(view, weekly);
    this.formatWeekTicks(view, weekly);
    queueMicrotask(() => this.finishTimelineLayout(view, weekly));
  }

  private formatDayTicks(view: GanttView, weekly: boolean): void {
    // In a fitted Days view, leave at least 16px between date labels.
    const dayStride = Math.ceil(16 / view.unitWidth);
    for (const [index, tick] of view.unitTicks.entries()) {
      tick.label.text = !weekly && index % dayStride === 0 ? tick.date.format('d') : '';
      tick.label.y = 38;
      tick.label.style = {
        fontSize: '11px',
        ...(tick.metadata?.isToday && {color: '#0369a1', fontWeight: 700}),
      };
      if (this.unit.teachingPeriod?.breakAt(tick.date.value)) {
        tick.rect.background = '#e5e7eb';
      }
    }
  }

  private formatWeekTicks(view: GanttView, weekly: boolean): void {
    const weekWidth = view.unitWidth * 7;
    const weekStride = Math.ceil(30 / weekWidth);
    for (const [index, tick] of view.periodTicks.entries()) {
      tick.label.text =
        index % weekStride === 0 ? this.weekLabel(tick.date, weekly, weekWidth) : '';
      tick.label.y = weekly ? 23 : 19;
    }
  }

  private weekLabel(date: GanttDate, weekly: boolean, weekWidth: number): string {
    const isBreak = this.unit.teachingPeriod?.weekPausingBreakAt(date.value);
    if (!weekly && weekWidth < 120) {
      return isBreak ? 'Break' : date.format('d MMM');
    }
    const week = this.unit.weekNumber(date.value);
    if (weekWidth < 60) {
      return isBreak ? 'Br' : `W${week}`;
    }
    const label = isBreak ? 'Break' : `Week ${week}`;
    return weekly ? label : `${label} · ${date.format('d MMM')}`;
  }

  private finishTimelineLayout(view: GanttView, weekly: boolean): void {
    if (view !== this.gantt?.view) {
      return;
    }
    if (this.fitting) {
      this.fitTimeline();
    }
    const chart = this.gantt.element;
    // Keep the same date at the left edge when zooming a scrolled timeline.
    if (this.firstVisibleDay !== undefined) {
      const viewport = chart.querySelector<HTMLElement>('.gantt-main-container');
      if (viewport) {
        viewport.scrollLeft = this.firstVisibleDay * view.unitWidth;
      }
      this.firstVisibleDay = undefined;
    }

    // Worktile reuses SVG nodes across scales. Replace only our second lines
    // after Angular updates the bound week and day text.
    const header = chart.querySelector('gantt-calendar-header');
    if (!header) {
      return;
    }
    header
      .querySelectorAll('.primary-text tspan, .secondary-text tspan')
      .forEach((line) => line.remove());
    const ticks = weekly ? view.periodTicks : view.unitTicks;
    const labels = header.querySelectorAll<SVGTextElement>(
      weekly ? '.primary-text' : '.secondary-text',
    );
    const shortWeekFormat = view.unitWidth >= 6 ? 'd MMM' : 'd/M';
    const weekFormat = view.unitWidth >= 10 ? 'EEE d MMM' : shortWeekFormat;
    const dayFormat = view.unitWidth < 24 ? 'EEEEEE' : 'EEE';
    labels.forEach((label, index) => {
      const tick = ticks[index];
      if (!tick?.label.text || (weekly && view.unitWidth < 4)) {
        return;
      }
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      line.setAttribute('x', String(tick.label.x));
      line.setAttribute('dy', weekly ? '21' : '14');
      line.setAttribute('font-size', weekly && view.unitWidth > 10 ? '12px' : '11px');
      line.textContent = tick.date.format(weekly ? weekFormat : dayFormat);
      label.append(line);
    });
  }

  position(date: Date, view: GanttView): number {
    return (differenceInCalendarDays(date, view.start.value) + 0.5) * view.unitWidth;
  }

  // Worktile's drag event only reports the dates after rounding down. Track
  // movement from the grip's pickup point, including any horizontal scrolling.
  trackResizeHandle(event: PointerEvent): void {
    const handle = event.target as HTMLElement;
    if (!event.isPrimary || event.button !== 0 || !handle.matches('.drag-handles .handle')) {
      return;
    }
    const viewport = handle.closest<HTMLElement>('.gantt-main-container');
    if (!viewport) {
      return;
    }
    this.grip = {
      field: handle.matches(':first-child') ? 'start' : 'target',
      viewport,
      originX: event.clientX + viewport.scrollLeft,
      clientX: event.clientX,
    };
    const grip = this.grip;
    const move = (e: PointerEvent) => {
      grip.clientX = e.clientX;
    };
    handle.setPointerCapture(event.pointerId);
    handle.addEventListener('pointermove', move);
    handle.addEventListener(
      'lostpointercapture',
      () => {
        handle.removeEventListener('pointermove', move);
        this.grip = undefined;
      },
      {once: true},
    );
  }

  snappedDate(
    row: TaskRow,
    field: DateField,
    original: Date,
    distance: number,
    view: GanttView,
  ): Date {
    const days = Math.round(distance / view.unitWidth);
    const min = startOfDay(this.minimum(row, field) ?? view.start.value).getTime();
    const max = startOfDay(this.maximum(row, field) ?? view.end.value).getTime();
    const date = addDays(startOfDay(original), days).getTime();
    return new Date(Math.min(max, Math.max(min, date)));
  }

  // Keep Worktile's original refs until release so each drag distance is measured
  // from the pickup point. Its bar, tooltip and saved range use the same dates.
  private showDragRange(row: TaskRow, startDate: Date, targetDate: Date): void {
    const bar = this.gantt?.element.querySelector<HTMLElement>('.gantt-bar-draggable-drag');
    if (!bar) {
      return;
    }
    const view = this.gantt.view;
    const start = new GanttDate(startDate).startOfDay();
    const end = new GanttDate(targetDate).endOfDay();
    this.gantt.getGanttItem(row.id).updateDate(start, end);
    const left = view.getXAtDate(start);
    const width = view.calculateRangeWidth(start, end);
    bar.style.left = `${left}px`;
    bar.style.width = `${width}px`;
    const mask = this.gantt.element.querySelector<HTMLElement>('.gantt-drag-mask');
    if (mask) {
      const viewport = bar.closest('.gantt-main-container');
      mask.style.left = `${left - viewport.scrollLeft}px`;
      mask.style.width = `${width}px`;
      mask.querySelector('.start').textContent = start.format(this.viewOptions().dragTooltipFormat);
      mask.querySelector('.end').textContent = end.format(this.viewOptions().dragTooltipFormat);
    }
  }

  resizeBar({item}: GanttDragEvent, commit: boolean): void {
    const row = item as TaskRow;
    if (!this.items.includes(row)) {
      return;
    }
    const range = this.dragRange(row, commit);
    if (!commit) {
      const field = this.grip?.field;
      const {start, target} = range;
      this.preview = {row, dates: field ? {[field]: range[field]} : {start, target}};
      this.showDragRange(row, start, target);
      return;
    }

    this.preview = undefined;
    if (this.saving.has(row.task.id)) {
      this.buildRows();
      return;
    }
    if (range.moving) {
      this.moveBar(row, range.start, range.target);
    } else if (!isSameDay(range.start, row.dates.start)) {
      this.setDate(row, 'start', range.start);
    } else {
      this.setDate(row, 'target', range.target);
    }
    if (range.bounded) {
      this.buildRows();
    }
  }

  // Worktile mutates item.start/end to Unix seconds. Compare with the saved
  // dates before clamping so a whole-bar move preserves its duration.
  private dragRange(row: TaskRow, commit: boolean) {
    let start = startOfDay(new GanttDate(row.start).value);
    let target = startOfDay(new GanttDate(row.end).value);
    if (!commit && this.grip) {
      const {field, viewport, clientX, originX} = this.grip;
      const distance = clientX + viewport.scrollLeft - originX;
      const date = this.snappedDate(row, field, row.dates[field], distance, this.gantt.view);
      start = field === 'start' ? date : row.dates.start;
      target = field === 'target' ? date : row.dates.target;
    }
    const moving = !isSameDay(start, row.dates.start) && !isSameDay(target, row.dates.target);
    const deadline = row.dates.deadline;
    const bounded = !!deadline && target > deadline;
    if (bounded) {
      if (moving) {
        start = addDays(start, differenceInCalendarDays(deadline, target));
      }
      target = startOfDay(deadline);
    }
    return {start, target, moving, bounded};
  }

  private moveBar(row: TaskRow, start: Date, target: Date): void {
    if (isSameDay(start, row.dates.start)) {
      return;
    }
    // Save both dates atomically, keeping the shared feedback date fixed.
    row.dates.start = start;
    row.dates.target = target;
    this.dateChange.emit({
      task: row.task,
      grade: row.overrideGrade,
      field: 'range',
      value: {start, target},
    });
  }

  canEdit(row: TaskRow, field: DateField): boolean {
    return !this.saving.has(row.task.id) && (field !== 'deadline' || !row.overrideGrade);
  }

  minimum(row: TaskRow, field: DateField): Date | null {
    if (field === 'start') {
      return null;
    }
    return field === 'target' ? row.dates.start : row.dates.target;
  }

  maximum(row: TaskRow, field: DateField): Date | null {
    if (field === 'deadline') {
      return null;
    }
    return field === 'target' ? row.dates.deadline : row.dates.target;
  }

  beginDeadlineDrag(event: PointerEvent, row: TaskRow): void {
    if (event.button !== 0 || !event.isPrimary || !this.canEdit(row, 'deadline')) {
      return;
    }
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.deadlineDrag = {
      row,
      pointerId: event.pointerId,
      x: event.clientX,
      original: row.dates.deadline,
    };
  }

  moveDeadline(event: PointerEvent): void {
    if (this.deadlineDrag?.pointerId !== event.pointerId) {
      return;
    }
    const {row, original, x} = this.deadlineDrag;
    row.dates.deadline = this.snappedDate(
      row,
      'deadline',
      original,
      event.clientX - x,
      this.gantt.view,
    );
  }

  finishDeadlineDrag(event: PointerEvent, save: boolean): void {
    if (this.deadlineDrag?.pointerId !== event.pointerId) {
      return;
    }
    const {row, original} = this.deadlineDrag;
    this.deadlineDrag = undefined;
    const value = row.dates.deadline;
    row.dates.deadline = original;
    if (save) {
      this.setDate(row, 'deadline', value);
    }
  }

  setDate(row: TaskRow, field: DateField, value: Date): void {
    if (!value || !this.canEdit(row, field) || isSameDay(value, row.dates[field])) {
      return;
    }
    row.dates[field] = value;
    this.dateChange.emit({task: row.task, grade: row.overrideGrade, field, value});
  }

  reset(row: TaskRow): void {
    if (!row.hasOverride || this.saving.has(row.task.id)) {
      return;
    }
    this.dateChange.emit({task: row.task, grade: this.grade, field: 'reset', value: null});
  }
}
