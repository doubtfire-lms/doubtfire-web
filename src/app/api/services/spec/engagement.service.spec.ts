import {describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {Subject, of} from 'rxjs';
import {Project} from 'src/app/api/models/project';
import {EngagementService} from '../engagement.service';

describe('EngagementService', () => {
  it('refreshes after 15 minutes and keeps deleted stamps out of subsequent cache hits', () => {
    vi.useFakeTimers();
    try {
      const get = vi.fn(() => of([])).mockReturnValueOnce(of([{id: 11}]));
      const service = new EngagementService(
        {get} as unknown as HttpClient,
        {} as never,
        {} as never,
      );
      const project = Object.assign(new Project(), {id: 7});
      const receive = vi.fn();

      service.loadEngagements(project).subscribe(receive);
      vi.advanceTimersByTime(15 * 60 * 1000 - 1);
      service.loadEngagements(project).subscribe(receive);
      expect(get).toHaveBeenCalledOnce();
      expect(receive).toHaveBeenLastCalledWith([expect.objectContaining({id: 11})]);

      vi.advanceTimersByTime(2);
      service.loadEngagements(project).subscribe(receive);
      service.loadEngagements(project).subscribe(receive);
      expect(get).toHaveBeenCalledTimes(2);
      expect(receive).toHaveBeenLastCalledWith([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it('reuses a pending dashboard request and caches an empty response', () => {
    const response: Subject<unknown[]> = new Subject();
    const get = vi.fn(() => response);
    const service = new EngagementService({get} as unknown as HttpClient, {} as never, {} as never);
    const project = Object.assign(new Project(), {id: 7});
    const receive = vi.fn();

    service.loadEngagements(project).subscribe().unsubscribe();
    service.loadEngagements(project).subscribe(receive);
    response.next([]);
    response.complete();
    service.loadEngagements(project).subscribe(receive);

    expect(receive).toHaveBeenCalledTimes(2);
    expect(get).toHaveBeenCalledOnce();
  });
});
