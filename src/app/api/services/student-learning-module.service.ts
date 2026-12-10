import {EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {StudentLearningModule, StudentModuleTask} from 'src/app/api/models/student-learning-module';
import API_URL from 'src/app/config/constants/apiUrl';

@Injectable({providedIn: 'root'})
export class StudentLearningModuleService extends EntityService<StudentLearningModule> {
  protected readonly endpointFormat = 'learning_modules/enrolled';

  constructor(http: HttpClient) {
    super(http, API_URL);
    this.mapping.addKeys('id', 'code', 'name', 'description', {
      keys: 'tasks',
      toEntityFn: (data, key) => {
        const tasks = data[key] as StudentModuleTask[];
        return [...tasks].sort((a, b) =>
          a.abbreviation.localeCompare(b.abbreviation, undefined, {numeric: true}),
        );
      },
    });
  }

  public override createInstanceFrom(): StudentLearningModule {
    return new StudentLearningModule();
  }

  public openProject(moduleId: number): Observable<{project_id: number}> {
    return this.post(
      {id: moduleId},
      {endpointFormat: `${this.endpointFormat}/:id:/project`, body: {}},
    );
  }
}
