import {PageEvent} from '@angular/material/paginator';
import {EMPTY, Observable, Subject, Subscription, catchError, finalize, switchMap, tap} from 'rxjs';
import {Page, PageQuery} from 'src/app/api/services/paginated-resource.service';

export class PagedList<T, Q extends PageQuery> {
  items: T[] = [];
  total = 0;
  loading = false;
  error: unknown = null;
  query: Q;

  private readonly reload$: Subject<void> = new Subject();
  private readonly subscription: Subscription;

  constructor(
    private readonly fetchPage: (query: Q) => Observable<Page<T>>,
    initialQuery: Q,
    private readonly onError?: (error: unknown) => void,
    private readonly onLoaded?: (page: Page<T>) => void,
  ) {
    this.query = initialQuery;
    this.subscription = this.reload$
      .pipe(
        switchMap(() => {
          this.loading = true;
          this.error = null;
          return this.fetchPage({...this.query}).pipe(
            tap((page) => {
              this.items = page.items;
              this.total = page.total;
              this.query = {...this.query, page: page.page, perPage: page.perPage};
              this.onLoaded?.(page);
            }),
            catchError((error: unknown) => {
              this.error = error;
              this.onError?.(error);
              return EMPTY;
            }),
            finalize(() => {
              this.loading = false;
            }),
          );
        }),
      )
      .subscribe();
  }

  reload(): void {
    this.reload$.next();
  }

  updateQuery(changes: Partial<Q>, resetPage = false): void {
    this.query = {...this.query, ...changes, ...(resetPage ? {page: 1} : {})};
    this.reload();
  }

  onPage(event: PageEvent): void {
    const page = event.pageSize === this.query.perPage ? event.pageIndex + 1 : 1;
    this.updateQuery({page, perPage: event.pageSize} as Partial<Q>);
  }

  destroy(): void {
    this.subscription.unsubscribe();
  }
}
