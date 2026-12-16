import {beforeEach, describe, expect, it} from 'vitest';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {applyTaskDateChange} from './task-dates';

describe('applyTaskDateChange', () => {
  const unit = new Unit();
  const credit = unit.gradeDefinitions.find((grade) => grade.value === 1);
  const distinction = unit.gradeDefinitions.find((grade) => grade.value === 2);
  const start = new Date(2027, 2, 8);
  const target = new Date(2027, 2, 14);
  let task: TaskDefinition;

  beforeEach(() => {
    unit.allowFlexibleDates = true;
    task = new TaskDefinition(unit);
    task.targetGrade = credit.value;
    task.startDate = new Date(2027, 2, 1);
    task.targetDate = new Date(2027, 2, 7);
    task.dueDate = new Date(2027, 2, 21);
  });

  it('preserves stored overrides when editing a non-flexible unit', () => {
    unit.allowFlexibleDates = false;
    task.setGradeStartDate(credit.value, task.startDate);
    task.setGradeTargetDate(credit.value, task.targetDate);
    const overrides = task.gradeDueDates.map((dates) => ({...dates}));
    applyTaskDateChange({task, field: 'range', value: {start, target}});
    expect(task.startDate).toEqual(start);
    expect(task.targetDate).toEqual(target);
    expect(task.gradeDueDates).toEqual(overrides);
  });

  it('moves the default range without changing the feedback deadline', () => {
    const deadline = task.dueDate;
    applyTaskDateChange({task, field: 'range', value: {start, target}});
    expect(task.startDate).toEqual(start);
    expect(task.targetDate).toEqual(target);
    expect(task.dueDate).toEqual(deadline);
    expect(task.gradeDueDates).toHaveLength(0);
  });

  it('clears only the edited field of a legacy minimum-grade override', () => {
    task.setGradeStartDate(credit.value, start);
    task.setGradeTargetDate(credit.value, target);
    const newTarget = new Date(2027, 2, 12);
    applyTaskDateChange({task, grade: credit, field: 'target', value: newTarget});
    expect(task.targetDate).toEqual(newTarget);
    expect(task.gradeTargetDate(credit.value)).toBeNull();
    expect(task.gradeStartDate(credit.value)).toEqual(start);
  });

  it('sets and resets a higher grade without changing the defaults', () => {
    const {startDate, targetDate} = task;
    applyTaskDateChange({task, grade: distinction, field: 'range', value: {start, target}});
    expect(task.gradeStartDate(distinction.value)).toEqual(start);
    expect(task.gradeTargetDate(distinction.value)).toEqual(target);
    applyTaskDateChange({task, grade: distinction, field: 'reset', value: null});
    expect(task.gradeStartDate(distinction.value)).toBeNull();
    expect(task.gradeTargetDate(distinction.value)).toBeNull();
    expect(task.startDate).toEqual(startDate);
    expect(task.targetDate).toEqual(targetDate);
  });
});
