import {Entity} from 'ngx-entity-service';

export class ModuleOverseerStep extends Entity {
  id: number;
  name: string;
  displayName: string;
  stepType: 'status_check' | 'output_diff' = 'status_check';
  timeout = 30;
  sortOrder = 0;
  runCommand = '';
  description = '';
  displayDescription = '';
  enabled = true;
}

export class ModuleDiscussionPrompt extends Entity {
  id: number;
  content: string;
  priority = 1;
}
