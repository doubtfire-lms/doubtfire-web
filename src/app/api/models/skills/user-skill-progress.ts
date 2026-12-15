import type {SkillLevel} from './skill-level';

export interface UnitSkillEvidence {
  level: SkillLevel;
  submitted: number;
  endorsed: number;
}

export interface UnitSkillProgress {
  projectId: number;
  unitId: number;
  code: string;
  name: string;
  teachingPeriod: string;
  courseCodes: string[];
  evidence: UnitSkillEvidence[];
}

export interface UserSkillProgress {
  userName: string;
  totals?: UnitSkillEvidence[];
  units: UnitSkillProgress[];
}
