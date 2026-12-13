import {SkillLevel} from './skill-level';

export class SkillEvidence extends SkillLevel {
  evidenceId: number;
  studentSelected = false;
  submittedAt: string;
  endorsedAt?: string;
}
