import {GanttItem, GanttItemType} from '@worktile/gantt';
import {addDays, getUnixTime, startOfDay} from 'date-fns';
import type {TaskDefinition} from 'src/app/api/models/task-definition';
import type {GradeDefinition, Unit} from 'src/app/api/models/unit';
import type {DateField} from '../task-dates';

export interface TaskRow extends GanttItem {
  overrideGrade?: GradeDefinition;
  hasOverride: boolean;
  task: TaskDefinition;
  dates: Record<DateField, Date | null>;
  inherited: {start: boolean; target: boolean};
  reference?: {start: Date; target: Date; label: string};
}

export function createTaskRow(task: TaskDefinition, selectedGrade?: GradeDefinition): TaskRow {
  const grade = selectedGrade?.value;
  // Only a grade above the task's minimum gets its own editable dates.
  const useGradeDates = grade !== undefined && grade >= task.targetGrade;
  const overrideGrade = useGradeDates && grade > task.targetGrade ? selectedGrade : undefined;
  const startOverride = useGradeDates ? task.gradeStartDate(grade) : null;
  const targetOverride = useGradeDates ? task.gradeTargetDate(grade) : null;
  const defaults = {start: task.startDate, target: task.targetDate};
  const gradeDates = {
    start: startOverride ?? defaults.start,
    target: targetOverride ?? defaults.target,
  };
  const hasOverride = useGradeDates && grade > 0 && !!(startOverride || targetOverride);
  const dates = overrideGrade ? gradeDates : defaults;
  const row: TaskRow = {
    id: String(task.id),
    title: `${task.abbreviation} ${task.name}`,
    type: GanttItemType.bar,
    draggable: !task.inheritedFromProgram && !!(dates.start && dates.target),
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
  if (overrideGrade && defaults.start && defaults.target) {
    row.reference = {...defaults, label: 'Default dates'};
  } else if (selectedGrade && !overrideGrade && hasOverride) {
    // Older tasks can have a separate override at their own minimum grade.
    row.reference = {...gradeDates, label: `${selectedGrade.label} override`};
  }
  return row;
}

type BreakRow = GanttItem & {start: Date; end: Date};

export function teachingBreakRows(unit: Unit): BreakRow[] {
  return (unit.teachingPeriod?.breaks ?? [])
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
}

export function timelineBounds(unit: Unit, tasks: TaskDefinition[], breaks: BreakRow[]) {
  // Keep the same calendar when switching grades, including overrides outside the unit.
  const lastTeachingDate =
    unit.teachingPeriod?.lastTeachingDate ?? unit.lastTeachingDate ?? unit.endDate;
  const dates = [
    unit.startDate,
    lastTeachingDate,
    ...breaks.flatMap((period) => [period.start, period.end]),
    ...tasks.flatMap((task) => [
      task.startDate,
      task.targetDate,
      task.dueDate,
      ...(unit.allowFlexibleDates ? task.gradeDueDates : []).flatMap((override) => [
        override.startDate,
        override.targetDueDate,
      ]),
    ]),
  ]
    .filter(Boolean)
    .map((date) => getUnixTime(date));
  const start = Math.min(...dates);
  // Fit through the last teaching week or any later scheduled work. Manual
  // zoom keeps the remaining unit dates available for scheduling.
  const fitEnd = Math.max(...dates);
  const end = Math.max(fitEnd, getUnixTime(unit.endDate ?? lastTeachingDate));
  return {start, end, fitEnd};
}
