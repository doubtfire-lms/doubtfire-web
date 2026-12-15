import {describe, expect, it, vi} from 'vitest';
import {Subject, of, throwError} from 'rxjs';
import {Page} from 'src/app/api/services/paginated-resource.service';
import {PagedList} from './paged-list';

describe('PagedList', () => {
  it('can load another page after a failed request', () => {
    const onError = vi.fn();
    const fetchPage = vi
      .fn()
      .mockReturnValueOnce(throwError(() => new Error('Failed')))
      .mockReturnValueOnce(of({items: [2], page: 2, perPage: 25, total: 50}));
    const list: PagedList<number, {page: number; perPage: number}> = new PagedList(
      fetchPage,
      {page: 1, perPage: 25},
      onError,
    );

    list.reload();
    expect(onError).toHaveBeenCalledOnce();
    expect(list.loading).toBe(false);

    list.onPage({pageIndex: 1, pageSize: 25, length: 50});
    expect(fetchPage).toHaveBeenLastCalledWith({page: 2, perPage: 25});
    expect(list.items).toEqual([2]);
    expect(list.error).toBeNull();
    list.destroy();
  });

  it('ignores a previous request after the query changes', () => {
    const first: Subject<Page<number>> = new Subject();
    const second: Subject<Page<number>> = new Subject();
    const fetchPage = vi.fn().mockReturnValueOnce(first).mockReturnValueOnce(second);
    const list: PagedList<number, {page: number; perPage: number; query?: string}> = new PagedList(
      fetchPage,
      {
        page: 2,
        perPage: 25,
      },
    );

    list.reload();
    list.updateQuery({query: 'new'}, true);
    first.next({items: [1], page: 2, perPage: 25, total: 2});
    second.next({items: [3], page: 1, perPage: 25, total: 1});

    expect(fetchPage).toHaveBeenLastCalledWith({page: 1, perPage: 25, query: 'new'});
    expect(list.items).toEqual([3]);
    list.destroy();
  });
});
