import {describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {Subject} from 'rxjs';
import {Project} from 'src/app/api/models/project';
import {EngagementService} from '../engagement.service';

describe('EngagementService', () => {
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
