import {EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {ModuleTaskPrerequisite} from 'src/app/api/models/learning-module';
import API_URL from 'src/app/config/constants/apiUrl';

@Injectable()
export class ModuleTaskPrerequisiteService extends EntityService<ModuleTaskPrerequisite> {
  protected readonly endpointFormat =
    'admin/module_task_definitions/:moduleTaskDefinitionId:/prerequisites';

  constructor(httpClient: HttpClient) {
    super(httpClient, API_URL);
    this.mapping.addKeys('id', 'moduleTaskDefinitionId', 'prerequisiteId', 'requiredState');
    this.mapping.mapAllKeysToJsonExcept('id', 'moduleTaskDefinitionId');
  }

  public createInstanceFrom(_json: object): ModuleTaskPrerequisite {
    return new ModuleTaskPrerequisite();
  }
}
