import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {ModuleTask} from 'src/app/api/models/module-task';
import API_URL from 'src/app/config/constants/apiUrl';
import {MappingFunctions} from './mapping-fn';

@Injectable()
export class ModuleTaskService extends CachedEntityService<ModuleTask> {
  protected readonly endpointFormat = 'module_tasks/:id:';

  constructor(httpClient: HttpClient) {
    super(httpClient, API_URL);
    this.mapping.addKeys(
      'id',
      'moduleTaskDefinitionId',
      'status',
      {keys: 'submissionDate', toEntityFn: MappingFunctions.mapDate},
      {keys: 'completionDate', toEntityFn: MappingFunctions.mapDateToDay},
      'qualityPts',
      'submissions',
    );
  }

  public createInstanceFrom(_json: object): ModuleTask {
    return new ModuleTask();
  }
}
