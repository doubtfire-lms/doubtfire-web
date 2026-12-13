import {Entity, EntityCache} from 'ngx-entity-service';
import type {CourseUnitGroup} from './course-unit-group';
import type {CourseUnitPlacement} from './course-unit-placement';
import type {SkillFramework} from './skills/skill-framework';
import type {SkillLevel} from './skills/skill-level';
import type {UnitDefinition} from './unit-definition';

export class Course extends Entity {
  id: number;
  code = '';
  name = '';
  description = '';
  version = '';
  kind: 'degree' | 'major' | 'minor' = 'degree';
  frameworkIds: number[] = [];
  readonly frameworksCache: EntityCache<SkillFramework> = new EntityCache();
  readonly unitGroupsCache: EntityCache<CourseUnitGroup> = new EntityCache();
  units: CourseUnitPlacement[] = [];
  requiredSkills: SkillLevel[] = [];
  studentClaimCap: number | null = null;
  studentSkillCaps: {skill_id: number; cap: number}[] = [];

  get unitGroups(): CourseUnitGroup[] {
    return this.unitGroupsCache.currentValuesClone().sort((a, b) => a.position - b.position);
  }

  get frameworks(): SkillFramework[] {
    return this.frameworksCache.currentValuesClone();
  }

  get unitDefinitions(): UnitDefinition[] {
    return this.units.flatMap((placement) => (placement.definition ? [placement.definition] : []));
  }

  copy(): Course {
    const draft = Object.assign(new Course(), {
      id: this.id,
      code: this.code,
      name: this.name,
      description: this.description,
      version: this.version,
      kind: this.kind,
      frameworkIds: [...this.frameworkIds],
      units: [...this.units],
      requiredSkills: [...this.requiredSkills],
      studentClaimCap: this.studentClaimCap,
      studentSkillCaps: this.studentSkillCaps.map((entry) => ({...entry})),
    });
    this.frameworks.forEach((framework) => draft.frameworksCache.add(framework));
    this.unitGroups.forEach((group) => draft.unitGroupsCache.add(group));
    return draft;
  }
}
