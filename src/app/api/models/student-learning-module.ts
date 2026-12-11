import {Entity} from 'ngx-entity-service';
import {TaskStatusEnum} from './task-status';

export interface StudentModulePlacement {
  unit_code: string;
  project_id: number;
  task_abbreviation: string;
  required: boolean;
}

export interface StudentModuleTask {
  id: number;
  name: string;
  abbreviation: string;
  status: TaskStatusEnum;
  placements: StudentModulePlacement[];
}

export class StudentLearningModule extends Entity {
  id: number;
  code: string;
  name: string;
  description: string;
  tasks: StudentModuleTask[] = [];

  get teachingUnitCodes(): string[] {
    const codes = this.tasks.flatMap((task) =>
      task.placements.map((placement) => placement.unit_code),
    );
    return [...new Set(codes)].sort((first, second) => first.localeCompare(second));
  }

  get completedTaskCount(): number {
    return this.tasks.filter((task) => task.status === 'complete').length;
  }

  get progress(): number {
    return this.tasks.length ? (this.completedTaskCount / this.tasks.length) * 100 : 0;
  }
}
