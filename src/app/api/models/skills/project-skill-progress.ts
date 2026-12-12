import {Entity} from 'ngx-entity-service';
import type {UnitDefinition} from '../unit-definition';
import type {SkillOpportunity} from './skill-opportunity';

export class ProjectSkillProgress extends Entity {
  id: number;
  unitDefinition?: UnitDefinition;
  tasks: SkillOpportunity[] = [];
}
