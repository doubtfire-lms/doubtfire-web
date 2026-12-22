import {
  GanttBaselineItem,
  GanttDate,
  GanttDragEvent,
  GanttItem,
  GanttView,
  GanttViewOptions,
  GanttViewType,
  NgxGanttComponent,
} from '@worktile/gantt';
import {addDays, differenceInCalendarDays, isSameDay, startOfDay} from 'date-fns';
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
import {DateField, TaskDateChange} from '../task-dates';
import {formatCalendarTicks, renderCalendarSubtitles} from './gantt-header';
import {TaskRow, createTaskRow, teachingBreakRows, timelineBounds} from './gantt-rows';

type TimelineScale = 'weeks' | 'days';

interface ResizeGrip {
  field: 'start' | 'target';
  viewport: HTMLElement;
  originX: number;
  clientX: number;
}

@Component({
  selector: 'f-due-date-gantt',
  templateUrl: './due-date-gantt.component.html',
  styleUrl: './due-date-gantt.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class DueDateGanttComponent implements OnChanges, OnDestroy {
  @Input() unit: Unit;
  @Input() tasks: TaskDefinition[];
  @Input() saving: Set<number>;
  @Output() readonly dateChange: EventEmitter<TaskDateChange> = new EventEmitter();

  readonly fields = [
    {key: 'start', label: 'Start', icon: 'hourglass_empty'},
    {key: 'target', label: 'Target', icon: 'hourglass_bottom'},
    {key: 'deadline', label: 'Feedback deadline', icon: 'hourglass_full'},
  ] as const;
  readonly viewType = GanttViewType.day;
  readonly chartStyles = {headerHeight: 60, rowHeight: 36, barHeight: 22};
  readonly dayWidths = {weeks: 20, days: 40};
  readonly zoomLevels = [50, 70, 80, 100, 125, 150, 200];
  readonly defaultZoom = this.zoomLevels.indexOf(100);

  scale: TimelineScale = 'weeks';
  readonly viewOptions = signal<GanttViewOptions>({
    precisionUnit: 'day',
    unitWidth: this.dayWidths[this.scale],
    dragTooltipFormat: 'MMM dd',
  });

  grades: GradeDefinition[];
  grade?: GradeDefinition;
  showDefaultRange: boolean;
  showDatesColumn = true;
  items: GanttItem[] = [];
  baselineItems: (GanttBaselineItem & {row: TaskRow})[] = [];
  start: number;
  end: number;
  fitEnd: number;

  protected deadlineDrag?: {row: TaskRow; pointerId: number; x: number; original: Date};
  protected preview?: {row: TaskRow; dates: Partial<Record<DateField, Date>>};
  private grip?: ResizeGrip;
  private fitObserver?: ResizeObserver;
  private firstVisibleDay?: number;
  private gantt?: NgxGanttComponent;

  // Worktile emits viewChange on scale changes, but not when the chart first mounts.
  @ViewChild(NgxGanttComponent)
  set chart(chart: NgxGanttComponent | undefined) {
    this.fitObserver?.disconnect();
    this.gantt = chart;
    if (!chart) {
      return;
    }
    this.formatView(chart.view);
    chart.detectChanges();
    if (this.fitting) {
      this.zoomToFit();
    }
  }

  ngOnChanges(): void {
    this.grades = this.unit.allowFlexibleDates
      ? this.unit.gradeDefinitions.filter((grade) => grade.value >= 0)
      : [];
    const selected = this.grades.find((grade) => grade.value === this.grade?.value);
    this.selectGrade(selected ?? this.grades[0]);
  }

  ngOnDestroy(): void {
    this.fitObserver?.disconnect();
  }

  selectGrade(grade?: GradeDefinition): void {
    this.grade = grade;
    this.buildRows();
  }

  get fitting(): boolean {
    return !!this.fitObserver;
  }

  get zoomPercent(): number {
    return Math.round((100 * this.viewOptions().unitWidth) / this.dayWidths[this.scale]);
  }

  get zoomOutIndex(): number {
    const zoom = this.zoomPercent;
    return this.zoomLevels.filter((level) => level < zoom).length - 1;
  }

  get zoomInIndex(): number {
    const zoom = this.zoomPercent;
    return this.zoomLevels.findIndex((level) => level > zoom);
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
    const breaks = teachingBreakRows(this.unit);
    const rows = this.tasks.map((task) => createTaskRow(task, this.grade));
    this.items = [...rows, ...breaks].sort((a, b) => Number(a.start) - Number(b.start));

    // Keep feedback clocks and default dates anchored while a bar moves.
    this.baselineItems = rows.map((row) => ({id: row.id, row}));
    this.showDefaultRange = rows.some((row) => row.overrideGrade && row.reference);

    const {start, end, fitEnd} = timelineBounds(this.unit, this.tasks, breaks);
    if (this.start !== start || this.end !== end || this.fitEnd !== fitEnd) {
      this.start = start;
      this.end = end;
      this.fitEnd = fitEnd;
      // Worktile recreates its view when the options object changes.
      this.viewOptions.update((options) => ({...options}));
    }
  }

  formatView(view: GanttView): void {
    // Both scales use Worktile's day view. Changing just the unit width refreshes
    // the header but leaves the native bars at their previous pixel positions.
    this.gantt?.computeRefs();
    const weekly = this.scale === 'weeks' || view.unitWidth < 8;
    formatCalendarTicks(view, this.unit, weekly);
    queueMicrotask(() => this.finishTimelineLayout(view, weekly));
  }

  private finishTimelineLayout(view: GanttView, weekly: boolean): void {
    if (view !== this.gantt?.view) {
      return;
    }
    if (this.fitting) {
      this.fitTimeline();
    }
    // Keep the same date at the left edge when zooming a scrolled timeline.
    if (this.firstVisibleDay !== undefined) {
      const viewport = this.viewport;
      if (viewport) {
        viewport.scrollLeft = this.firstVisibleDay * view.unitWidth;
      }
      this.firstVisibleDay = undefined;
    }

    renderCalendarSubtitles(this.gantt.element, view, weekly);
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
    const viewport = this.viewport;
    if (!viewport) {
      return;
    }
    const grip: ResizeGrip = {
      field: handle.matches(':first-child') ? 'start' : 'target',
      viewport,
      originX: event.clientX + viewport.scrollLeft,
      clientX: event.clientX,
    };
    this.grip = grip;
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
      const {dragTooltipFormat} = this.viewOptions();
      mask.style.left = `${left - this.viewport.scrollLeft}px`;
      mask.style.width = `${width}px`;
      mask.querySelector('.start').textContent = start.format(dragTooltipFormat);
      mask.querySelector('.end').textContent = end.format(dragTooltipFormat);
    }
  }

  resizeBar({item}: GanttDragEvent, commit: boolean): void {
    const row = item as TaskRow;
    if (!this.items.includes(row) || !row.draggable) {
      return;
    }
    const range = this.dragRange(row, commit ? undefined : this.grip);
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
  private dragRange(row: TaskRow, grip?: ResizeGrip) {
    let start = startOfDay(new GanttDate(row.start).value);
    let target = startOfDay(new GanttDate(row.end).value);
    if (grip) {
      const {field, viewport, clientX, originX} = grip;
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
    return (
      !row.task.inheritedFromProgram &&
      !this.saving.has(row.task.id) &&
      (field !== 'deadline' || !row.overrideGrade)
    );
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
    if (!row.hasOverride || !this.canEdit(row, 'start')) {
      return;
    }
    this.dateChange.emit({task: row.task, grade: this.grade, field: 'reset', value: null});
  }
}
