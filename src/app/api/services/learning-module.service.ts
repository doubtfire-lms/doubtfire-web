import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {LearningModule} from 'src/app/api/models/learning-module';
import API_URL from 'src/app/config/constants/apiUrl';
import {ModuleTaskDefinitionService} from './module-task-definition.service';

@Injectable()
export class LearningModuleService extends CachedEntityService<LearningModule> {
  protected readonly endpointFormat = 'learning_modules/:id:';
  public static readonly adminEndpoint = 'admin/learning_modules/:id:';

  constructor(
    httpClient: HttpClient,
    private moduleTaskDefinitionService: ModuleTaskDefinitionService,
  ) {
    super(httpClient, API_URL);
    this.mapping.addKeys('id', 'name', 'description', {
      keys: 'taskDefinitions',
      toEntityOp: (data: object, key: string, module: LearningModule) => {
        module.taskDefinitionsCache.clear();
        (data['task_definitions'] as object[] | undefined)?.forEach((definitionData) => {
          const definition = module.taskDefinitionsCache.getOrCreate(
            definitionData['id'],
            this.moduleTaskDefinitionService,
            definitionData,
            {constructorParams: module},
          );
          definition.learningModule = module;
        });
      },
    });
    this.mapping.mapAllKeysToJsonExcept('id', 'taskDefinitions');
  }

  public createInstanceFrom(_json: object): LearningModule {
    return new LearningModule();
  }
}
