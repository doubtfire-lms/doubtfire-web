import type {GanttDate, GanttView} from '@worktile/gantt';
import type {Unit} from 'src/app/api/models/unit';

export function formatCalendarTicks(view: GanttView, unit: Unit, weekly: boolean): void {
  formatDayTicks(view, unit, weekly);
  formatWeekTicks(view, unit, weekly);
}

function formatDayTicks(view: GanttView, unit: Unit, weekly: boolean): void {
  // In a fitted Days view, leave at least 16px between date labels.
  const dayStride = Math.ceil(16 / view.unitWidth);
  for (const [index, tick] of view.unitTicks.entries()) {
    tick.label.text = !weekly && index % dayStride === 0 ? tick.date.format('d') : '';
    tick.label.y = 38;
    tick.label.style = {
      fontSize: '11px',
      ...(tick.metadata?.isToday && {color: '#0369a1', fontWeight: 700}),
    };
    if (unit.teachingPeriod?.breakAt(tick.date.value)) {
      tick.rect.background = '#e5e7eb';
    }
  }
}

function formatWeekTicks(view: GanttView, unit: Unit, weekly: boolean): void {
  const weekWidth = view.unitWidth * 7;
  const weekStride = Math.ceil(30 / weekWidth);
  for (const [index, tick] of view.periodTicks.entries()) {
    tick.label.text = index % weekStride === 0 ? weekLabel(tick.date, unit, weekly, weekWidth) : '';
    tick.label.y = weekly ? 23 : 19;
  }
}

function weekLabel(date: GanttDate, unit: Unit, weekly: boolean, weekWidth: number): string {
  const isBreak = unit.teachingPeriod?.weekPausingBreakAt(date.value);
  if (!weekly && weekWidth < 120) {
    return isBreak ? 'Break' : date.format('d MMM');
  }
  const week = unit.weekNumber(date.value);
  if (weekWidth < 60) {
    return isBreak ? 'Br' : `W${week}`;
  }
  const label = isBreak ? 'Break' : `Week ${week}`;
  return weekly ? label : `${label} · ${date.format('d MMM')}`;
}

export function renderCalendarSubtitles(
  chart: HTMLElement,
  view: GanttView,
  weekly: boolean,
): void {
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
