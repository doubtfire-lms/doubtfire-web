import {Entity, EntityCache} from 'ngx-entity-service';
import type {Course} from './course';
import type {SkillLevel} from './skills/skill-level';
import type {Unit} from './unit';

export class UnitDefinition extends Entity {
  id: number;
  code = '';
  name = '';
  description = '';
  version = '';
  requiredSkills: SkillLevel[] = [];
  studentClaimCap: number | null = null;
  studentSkillCaps: {skill_id: number; cap: number}[] = [];
  requiredSkillCount = 0;
  readonly unitsCache: EntityCache<Unit> = new EntityCache();
  readonly coursesCache: EntityCache<Course> = new EntityCache();

  get units(): Unit[] {
    return this.unitsCache.currentValuesClone();
  }

  get courses(): Course[] {
    return this.coursesCache.currentValuesClone();
  }

  copy(): UnitDefinition {
    return Object.assign(new UnitDefinition(), {
      id: this.id,
      code: this.code,
      name: this.name,
      description: this.description,
      version: this.version,
      requiredSkills: [...this.requiredSkills],
      studentClaimCap: this.studentClaimCap,
      studentSkillCaps: this.studentSkillCaps.map((entry) => ({...entry})),
    });
  }
}
