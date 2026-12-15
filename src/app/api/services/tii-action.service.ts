import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {TiiAction} from 'src/app/api/models/doubtfire-model';
import API_URL from 'src/app/config/constants/apiUrl';
import {MappingFunctions} from './mapping-fn';
import {Page, PageQuery, PaginatedResourceService} from './paginated-resource.service';

export type TiiActionSortField = 'updated_at' | 'type' | 'last_run' | 'retries' | 'complete';

export interface TiiActionSearchQuery extends PageQuery {
  unitId?: number;
  showComplete?: boolean;
  query?: string;
  sort?: TiiActionSortField;
  direction?: 'asc' | 'desc';
}

@Injectable()
export class TiiActionService extends CachedEntityService<TiiAction> {
  protected readonly endpointFormat = 'tii_actions/:id:';

  public static readonly rolloverEndpointFormat = 'teaching_periods/:id:/rollover';

  constructor(
    httpClient: HttpClient,
    private readonly paginatedResources: PaginatedResourceService,
  ) {
    super(httpClient, API_URL);

    this.mapping.addKeys(
      'id',
      'type',
      'description',
      'complete',
      'retries',
      'retry',
      {
        keys: 'lastRun',
        toEntityFn: MappingFunctions.mapDateToDay,
        toJsonFn: MappingFunctions.mapDayToJson,
      },
      'errorCode',
      'errorMessage',
      'log',
    );

    this.mapping.addJsonKey('id', 'retry');
    // this.cacheBehaviourOnGet = 'cacheQuery';
  }

  public createInstanceFrom(_json: object): TiiAction {
    return new TiiAction();
  }

  public getActionsPage(query: TiiActionSearchQuery = {}): Observable<Page<TiiAction>> {
    let params = new HttpParams()
      .set('sort', query.sort ?? 'updated_at')
      .set('direction', query.direction ?? 'desc');
    if (query.unitId) {
      params = params.set('unit_id', query.unitId);
    }
    if (query.showComplete) {
      params = params.set('show_complete', true);
    }
    if (query.query?.trim()) {
      params = params.set('query', query.query.trim());
    }

    return this.paginatedResources.getPage(`${API_URL}/tii_actions`, query, {
      params,
      mapItem: (json) => this.cache.getOrCreate((json as {id: number}).id, this, json),
    });
  }
}
