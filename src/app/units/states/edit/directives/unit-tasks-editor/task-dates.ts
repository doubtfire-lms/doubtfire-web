import type {TaskDefinition} from 'src/app/api/models/task-definition';
import type {GradeDefinition} from 'src/app/api/models/unit';

export type DateField = 'start' | 'target' | 'deadline';

export type TaskDateChange = {
  task: TaskDefinition;
  grade?: GradeDefinition;
} & (
  | {field: DateField | 'reset'; value: Date | null}
  | {field: 'range'; value: {start: Date; target: Date}}
);

export function applyTaskDateChange({task, field, grade, value}: TaskDateChange): void {
  const gradeValue = grade?.value ?? task.targetGrade;
  switch (field) {
    case 'range':
      applyStartDate(task, gradeValue, value.start);
      applyTargetDate(task, gradeValue, value.target);
      break;
    case 'start':
      applyStartDate(task, gradeValue, value);
      break;
    case 'target':
      applyTargetDate(task, gradeValue, value);
      break;
    case 'deadline':
      task.dueDate = value;
      break;
    case 'reset':
      task.setGradeStartDate(gradeValue, null);
      task.setGradeTargetDate(gradeValue, null);
      break;
  }
}

// Editing a default also clears any legacy override for that field at the
// task's own minimum grade. Other grades and the untouched date are preserved.
function applyStartDate(task: TaskDefinition, grade: number, value: Date | null): void {
  if (grade !== task.targetGrade) {
    task.setGradeStartDate(grade, value);
    return;
  }
  task.startDate = value;
  if (task.unit.allowFlexibleDates && grade > 0 && task.gradeStartDate(grade)) {
    task.setGradeStartDate(grade, null);
  }
}

function applyTargetDate(task: TaskDefinition, grade: number, value: Date | null): void {
  if (grade !== task.targetGrade) {
    task.setGradeTargetDate(grade, value);
    return;
  }
  task.targetDate = value;
  if (task.unit.allowFlexibleDates && grade > 0 && task.gradeTargetDate(grade)) {
    task.setGradeTargetDate(grade, null);
  }
}
