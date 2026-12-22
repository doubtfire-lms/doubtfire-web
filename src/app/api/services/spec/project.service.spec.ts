import {describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {firstValueFrom, of} from 'rxjs';
import {ProjectService} from '../project.service';

describe('ProjectService', () => {
  function setup(get = vi.fn()) {
    return new ProjectService(
      {get} as unknown as HttpClient,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );
  }

  it('starts each project summary with its own empty portfolio', () => {
    const service = setup();
    const first = service.buildInstance({id: 1});
    const second = service.buildInstance({id: 2});

    first.portfolioFiles.push({idx: 0, kind: 'document', name: 'summary.pdf'});
    expect(second.portfolioFiles).toEqual([]);
  });

  it('keeps portfolio files when refreshing summaries before reopening a project', async () => {
    const files = [
      {idx: 0, kind: 'document', name: 'summary.pdf'},
      {idx: 1, kind: 'image', name: 'diagram.png'},
    ];
    const get = vi
      .fn()
      .mockReturnValueOnce(of({id: 1, target_grade: 2, portfolio_files: files}))
      .mockReturnValueOnce(of([{id: 1, target_grade: 3}]));
    const service = setup(get);
    const loadProject = () =>
      firstValueFrom(service.get({id: 1}, {cacheBehaviourOnGet: 'cacheQuery'}));

    const project = await loadProject();
    await firstValueFrom(service.fetchAll(undefined, {params: {include_inactive: true}}));

    expect(service.cache.get(1)).toBe(project);
    expect(project.targetGrade).toBe(3);
    expect(project.portfolioFiles).toEqual(files);
    expect(await loadProject()).toBe(project);
    expect(get).toHaveBeenCalledTimes(2);
  });
});
