import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import API_URL from 'src/app/config/constants/apiUrl';

@Injectable()
export class ModuleTaskDefinitionService extends CachedEntityService<ModuleTaskDefinition> {
  protected readonly endpointFormat = 'units/:unitId:/task_definitions/:id:';

  constructor(http: HttpClient) {
    super(http, API_URL);
    this.mapping.addKeys(
      'id',
      'name',
      'abbreviation',
      'description',
      'lockAssessmentsToTutorialStream',
      'prerequisiteIds',
    );
  }

  public createInstanceFrom(_json: object): ModuleTaskDefinition {
    return new ModuleTaskDefinition();
  }
}
