import {Entity, EntityCache} from 'ngx-entity-service';
import type {Skill} from './skill';

export class SkillFramework extends Entity {
  id: number;
  code = '';
  name = '';
  version = '';
  description = '';
  archived = false;
  readonly skillsCache: EntityCache<Skill> = new EntityCache();

  get skills(): Skill[] {
    return this.skillsCache.currentValuesClone().sort((a, b) => a.code.localeCompare(b.code));
  }
}
