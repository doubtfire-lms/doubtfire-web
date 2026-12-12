import {Entity, EntityCache} from 'ngx-entity-service';
import type {SkillFramework} from './skill-framework';
import type {SkillLevel} from './skill-level';

export class Skill extends Entity {
  id: number;
  code = '';
  name = '';
  description = '';
  archived = false;
  framework?: SkillFramework;
  readonly levelsCache: EntityCache<SkillLevel> = new EntityCache();

  get levels(): SkillLevel[] {
    return this.levelsCache.currentValuesClone().sort((a, b) => a.rank - b.rank);
  }
}
