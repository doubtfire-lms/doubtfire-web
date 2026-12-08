import {SkillLevel} from './skill-level';

export class SkillEvidence extends SkillLevel {
  evidenceId: number;
  submittedAt: string;
  endorsedAt?: string;
}
