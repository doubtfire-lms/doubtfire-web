import {EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {LearningModule} from 'src/app/api/models/learning-module';
import API_URL from 'src/app/config/constants/apiUrl';

@Injectable()
export class LearningModuleService extends EntityService<LearningModule> {
  protected readonly endpointFormat = 'learning_modules';

  constructor(httpClient: HttpClient) {
    super(httpClient, API_URL);
    this.mapping.addKeys('id', 'code', 'name', 'description', 'taskDefinitions');
  }

  public override createInstanceFrom(): LearningModule {
    return new LearningModule();
  }
}
