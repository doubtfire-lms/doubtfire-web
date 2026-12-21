import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ScormComment, Task, TestAttempt} from 'src/app/api/models/doubtfire-model';
import {AppInjector} from 'src/app/app-injector';
import {AlertService} from 'src/app/common/services/alert.service';
import API_URL from 'src/app/config/constants/apiUrl';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

@Injectable()
export class TestAttemptService extends CachedEntityService<TestAttempt> {
  protected readonly endpointFormat =
    'projects/:project_id:/task_def_id/:task_def_id:/test_attempts';
  protected readonly latestCompletedEndpoint =
    this.endpointFormat + '/latest?completed=:completed:';

  constructor(httpClient: HttpClient) {
    super(httpClient, API_URL);

    this.mapping.addKeys(
      'id',
      'terminated',
      'completionStatus',
      'successStatus',
      'scoreScaled',
      'cmiDatamodel',
      'attemptedTime',
    );
  }

  public override createInstanceFrom(_json: object, constructorParams: Task): TestAttempt {
    return new TestAttempt(constructorParams);
  }

  public getLatestCompletedAttempt(task: Task): Observable<TestAttempt> {
    return this.get(
      {
        project_id: task.project.id,
        task_def_id: task.taskDefId,
        completed: true,
      },
      {
        endpointFormat: this.latestCompletedEndpoint,
        constructorParams: task,
      },
    );
  }

  public overrideSuccessStatus(task: Task, testAttemptId: number, successStatus: boolean): void {
    const http = AppInjector.get(HttpClient);

    http
      .patch(`${AppInjector.get(DoubtfireConstants).API_URL}/test_attempts/${testAttemptId}`, {
        project_id: task.project.id,
        success_status: successStatus,
      })
      .subscribe({
        next: (_data) => {
          (AppInjector.get(AlertService) as AlertService).success(
            'Attempt pass status successfully overridden.',
            6000,
          );
        },
        error: (message) => {
          (AppInjector.get(AlertService) as AlertService).error(message, 6000);
        },
      });
  }

  public deleteAttempt(task: Task, comment: ScormComment): void {
    const http = AppInjector.get(HttpClient);
    const testAttemptId = comment.testAttempt.id;

    http
      .delete(`${AppInjector.get(DoubtfireConstants).API_URL}/test_attempts/${testAttemptId}`, {
        params: {project_id: task.project.id},
      })
      .subscribe({
        next: (_data) => {
          // Deleting the attempt also removes its summary comment on the server.
          task.testAttemptCache.delete(testAttemptId);
          task.commentCache.delete(comment.id);
          task.refreshCommentData();
          (AppInjector.get(AlertService) as AlertService).success(
            'Attempt successfully deleted.',
            6000,
          );
        },
        error: (message) => {
          (AppInjector.get(AlertService) as AlertService).error(message, 6000);
        },
      });
  }
}
