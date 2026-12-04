import {HttpClient, HttpParams} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';

export interface PageQuery {
  page?: number;
  perPage?: number;
}

export interface Page<T> {
  items: T[];
  page: number;
  perPage: number;
  total: number;
}

interface PageResponse {
  page: number;
  per_page: number;
  total: number;
  [key: string]: unknown;
}

interface PageOptions<T> {
  params?: HttpParams;
  itemsKey?: string;
  mapItem: (json: object) => T;
}

@Injectable({providedIn: 'root'})
export class PaginatedResourceService {
  constructor(private readonly httpClient: HttpClient) {}

  getPage<T>(url: string, query: PageQuery, options: PageOptions<T>): Observable<Page<T>> {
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
      })),
    );
  }
}
