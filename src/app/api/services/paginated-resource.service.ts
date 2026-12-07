import {HttpClient, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import {Page, PageQuery} from '../models/page';

export type {Page, PageQuery} from '../models/page';

interface PageResponse {
  page: number;
  per_page: number;
  total: number;
  [key: string]: unknown;
}

interface PageOptions<T, Extra extends object> {
  params?: HttpParams;
  itemsKey?: string;
  mapItem: (json: object) => T;
  mapMetadata?: (response: PageResponse) => Extra;
}

@Injectable({providedIn: 'root'})
export class PaginatedResourceService {
  constructor(private readonly httpClient: HttpClient) {}

  getPage<T, Extra extends object = object>(
    url: string,
    query: PageQuery,
    options: PageOptions<T, Extra>,
  ): Observable<Page<T> & Extra> {
    const params = (options.params ?? new HttpParams())
      .set('page', query.page ?? 1)
      .set('per_page', query.perPage ?? 25);
    const itemsKey = options.itemsKey ?? 'items';

    return this.httpClient.get<PageResponse>(url, {params}).pipe(
      map((response) => ({
        items: (response[itemsKey] as object[]).map(options.mapItem),
        page: response.page,
        perPage: response.per_page,
        total: response.total,
        ...(options.mapMetadata ? options.mapMetadata(response) : ({} as Extra)),
      })),
    );
  }
}
