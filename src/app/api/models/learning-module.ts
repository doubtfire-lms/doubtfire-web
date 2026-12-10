import {Entity, EntityCache} from 'ngx-entity-service';

export class ModuleTaskDefinition extends Entity {
  id: number;
  name: string;
  abbreviation: string;
  description: string;
  lockAssessmentsToTutorialStream: boolean;
  prerequisiteIds: number[] = [];
}

// A catalogue entry for a learning module unit and its importable tasks.
export class LearningModule extends Entity {
  id: number;
  name: string;
  description: string;
  readonly taskDefinitionsCache: EntityCache<ModuleTaskDefinition> = new EntityCache();

  get taskDefinitions(): readonly ModuleTaskDefinition[] {
    return this.taskDefinitionsCache.currentValues;
  }
}
