import {Entity} from 'ngx-entity-service';

export interface ModuleTaskDefinition {
  id: number;
  name: string;
  abbreviation: string;
  description: string;
  prerequisite_ids: number[];
}

// A catalogue entry for a learning module unit and its importable tasks.
export class LearningModule extends Entity {
  id: number;
  code: string;
  name: string;
  description: string;
  taskDefinitions: ModuleTaskDefinition[] = [];
}
