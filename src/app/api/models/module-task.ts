import {Entity} from 'ngx-entity-service';
import {TaskStatusEnum} from './task-status';

export class ModuleTask extends Entity {
  id: number;
  moduleTaskDefinitionId: number;
  status: TaskStatusEnum;
  submissionDate: Date | null;
  completionDate: Date | null;
  qualityPts: number;
  submissions: {
    id: number;
    submission_time: string;
    assessment_time: string | null;
    outcome: string | null;
    source_unit_id: number | null;
    assessor_id: number | null;
  }[] = [];
}
