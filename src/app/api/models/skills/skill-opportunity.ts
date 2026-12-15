import type {TaskStatusEnum} from '../task-status';
import type {SkillEvidence} from './skill-evidence';
import type {SkillLevel} from './skill-level';

export class SkillOpportunity {
  taskDefinitionId: number;
  abbreviation = '';
  name = '';
  taskId?: number;
  status?: TaskStatusEnum;
  skills: SkillLevel[] = [];
  evidence: SkillEvidence[] = [];
}
