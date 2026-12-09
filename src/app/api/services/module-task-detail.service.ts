import {EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import {ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {ModuleDiscussionPrompt, ModuleOverseerStep} from 'src/app/api/models/module-task-detail';
import API_URL from 'src/app/config/constants/apiUrl';

@Injectable()
export class ModuleOverseerStepService extends EntityService<ModuleOverseerStep> {
  protected readonly endpointFormat = 'admin/module_task_definitions/:id:/overseer_steps';

  constructor(private http: HttpClient) {
    super(http, API_URL);
    this.mapping.onlyMapChanges = false;
    this.mapping.addKeys(
      'id',
      'name',
      'displayName',
      'stepType',
      'timeout',
      'sortOrder',
      'runCommand',
      'description',
      'displayDescription',
      'enabled',
    );
    this.mapping.mapAllKeysToJsonExcept('id');
  }

  public createInstanceFrom(_json: object): ModuleOverseerStep {
    return new ModuleOverseerStep();
  }

  public replace(
    definition: ModuleTaskDefinition,
    steps: ModuleOverseerStep[],
  ): Observable<ModuleOverseerStep[]> {
    return this.http
      .put<{overseer_steps: object[]}>(
        `${API_URL}/admin/module_task_definitions/${definition.id}/overseer_steps`,
        {
          steps: steps.map((step) => step.toJson(this.mapping)),
        },
      )
      .pipe(map(({overseer_steps}) => overseer_steps.map((row) => this.buildInstance(row))));
  }
}

@Injectable()
export class ModuleDiscussionPromptService extends EntityService<ModuleDiscussionPrompt> {
  protected readonly endpointFormat = 'admin/module_task_definitions/:id:/discussion_prompts';

  constructor(private http: HttpClient) {
    super(http, API_URL);
    this.mapping.onlyMapChanges = false;
    this.mapping.addKeys('id', 'content', 'priority');
    this.mapping.mapAllKeysToJsonExcept('id');
  }

  public createInstanceFrom(_json: object): ModuleDiscussionPrompt {
    return new ModuleDiscussionPrompt();
  }

  public replace(
    definition: ModuleTaskDefinition,
    prompts: ModuleDiscussionPrompt[],
  ): Observable<ModuleDiscussionPrompt[]> {
    return this.http
      .put<{discussion_prompts: object[]}>(
        `${API_URL}/admin/module_task_definitions/${definition.id}/discussion_prompts`,
        {
          prompts: prompts.map((prompt) => prompt.toJson(this.mapping)),
        },
      )
      .pipe(
        map(({discussion_prompts}) => discussion_prompts.map((row) => this.buildInstance(row))),
      );
  }
}
