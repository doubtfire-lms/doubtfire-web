import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, of, tap} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {TaskDefinition} from '../models/task-definition';
import {TaskPrerequisite, TaskPrerequisiteData} from '../models/task-prerequisite';

@Injectable()
export class TaskPrerequisiteService extends CachedEntityService<TaskPrerequisite> {
  protected readonly endpointFormat =
    'units/:unitId:/task_definitions/:taskDefId:/prerequisites/:prerequisiteId:';

  protected readonly unitEndpointFormat = 'units/:unitId:/task_prerequisites';

  constructor(httpClient: HttpClient) {
    super(httpClient, API_URL);

    this.mapping.addKeys('id', 'taskDefinitionId', 'prerequisiteId', 'taskStatus');

    // this.mapping.mapAllKeysToJsonExcept('id', 'taskDefinitionId', 'prerequisiteId', 'taskStatus');
    this.mapping.mapAllKeysToJsonExcept('id');
  }

  public override createInstanceFrom(json: TaskPrerequisiteData): TaskPrerequisite {
    return new TaskPrerequisite(json);
  }

  private taskPathIds(definition: TaskDefinition) {
    return {unitId: definition.unit.id, taskDefId: definition.id};
  }

  public cacheForTask(definition: TaskDefinition, data: object[]): void {
    const cache = definition.taskPrerequisitesCache;
    const links = data.map((item) =>
      item instanceof TaskPrerequisite ? item : this.buildInstance(item, {cache}),
    );
    this.syncLinks(definition, links);

    // Register the same query as a direct task request, including empty lists.
    const path = this.buildEndpoint(this.endpointFormat, this.taskPathIds(definition));
    cache.registerQuery(path, of(links)).subscribe();
  }

  public loadForTask(definition: TaskDefinition): Observable<TaskPrerequisite[]> {
    return this.query(this.taskPathIds(definition), {
      cache: definition.taskPrerequisitesCache,
    }).pipe(tap((links) => this.syncLinks(definition, links)));
  }

  private syncLinks(definition: TaskDefinition, links: TaskPrerequisite[]): void {
    for (const link of links) {
      link.taskDefinition = definition;
      link.prerequisite = definition.unit.taskDef(link.prerequisiteId);
    }

    // EntityCache merges responses, so remove links deleted since the last load.
    const cache = definition.taskPrerequisitesCache;
    const ids = new Set(links.map((link) => link.id));
    for (const previous of cache.currentValues) {
      if (!ids.has(previous.id)) {
        cache.delete(previous);
      }
    }
  }

  public getUnitPrerequisites(unitId: number) {
    return this.fetchAll(
      {
        unitId: unitId,
      },
      {
        endpointFormat: this.unitEndpointFormat,
      },
    );
  }
}
