import {Entity} from 'ngx-entity-service';
import type {Skill} from './skill';

export class SkillLevel extends Entity {
  id: number;
  skillId: number;
  name = '';
  rank = 0;
  description = '';
  official = false;
  skill?: Skill;
  frameworkId?: number;
  private mappedSkillCode = '';
  private mappedSkillName = '';
  private mappedSkillDescription = '';

  get skillCode(): string {
    return this.skill?.code ?? this.mappedSkillCode;
  }

  set skillCode(value: string) {
    this.mappedSkillCode = value;
  }

  get skillName(): string {
    return this.skill?.name ?? this.mappedSkillName;
  }

  set skillName(value: string) {
    this.mappedSkillName = value;
  }

  get skillDescription(): string {
    return this.skill?.description ?? this.mappedSkillDescription;
  }

  set skillDescription(value: string) {
    this.mappedSkillDescription = value;
  }
}
