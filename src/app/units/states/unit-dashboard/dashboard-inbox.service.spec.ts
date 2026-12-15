import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {Router} from '@angular/router';
import {Subject, defer, firstValueFrom} from 'rxjs';
import {Task, TaskService, Unit, UserService} from 'src/app/api/models/doubtfire-model';
import {DashboardInboxService} from './dashboard-inbox.service';

describe('DashboardInboxService', () => {
  const unit = Object.assign(new Unit(), {id: 1});
  const viewer = {id: 5};
  let service: DashboardInboxService;
  let response: Subject<Task[]>;
  let navigationId: number;
  const send = vi.fn(() => response);
  const queryTasksForTaskInbox = vi.fn(() => defer(send));

  beforeEach(() => {
    vi.clearAllMocks();
    response = new Subject<Task[]>();
    viewer.id = 5;
    navigationId = 10;
    TestBed.configureTestingModule({
      providers: [
        {provide: UserService, useValue: {currentUser: viewer}},
        {provide: TaskService, useValue: {queryTasksForTaskInbox}},
        {
          provide: Router,
          useValue: {
            currentNavigation: () => null,
            lastSuccessfulNavigation: () => ({
              id: navigationId,
              previousNavigation: {id: navigationId - 1},
            }),
          },
        },
      ],
    });
    service = TestBed.inject(DashboardInboxService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('hands a completed all-student inbox to the next page exactly once', async () => {
    service.load(unit, false).subscribe();
    const tasks = [new Task()];
    response.next(tasks);
    response.complete();
    navigationId++;

    expect(await firstValueFrom(service.take(unit, false))).toBe(tasks);
    expect(send).toHaveBeenCalledOnce();
    expect(service.take(unit, false)).toBeUndefined();
  });

  it('keeps a matching View as request alive after the dashboard unsubscribes', async () => {
    service.load(unit, true, 7).subscribe().unsubscribe();
    expect(queryTasksForTaskInbox).toHaveBeenCalledWith(unit, undefined, true, 7);
    navigationId++;
    const result = firstValueFrom(service.take(unit, true, 7));
    response.next([]);
    response.complete();

    expect(await result).toEqual([]);
    expect(send).toHaveBeenCalledOnce();
  });

  it('discards failed requests', () => {
    service.load(unit, true).subscribe({error: () => {}});
    response.error(new Error('Unavailable'));
    navigationId++;
    expect(service.take(unit, true)).toBeUndefined();
  });

  it.each(['account', 'unit', 'students', 'staff', 'navigation', 'expiry'])(
    'discards the request on a mismatch in %s',
    (reason) => {
      vi.useFakeTimers({toFake: ['Date']});
      service.load(unit, true, 7).subscribe();
      navigationId += reason === 'navigation' ? 2 : 1;
      if (reason === 'account') {
        viewer.id++;
      }
      if (reason === 'expiry') {
        vi.setSystemTime(Date.now() + 31_000);
      }

      const target = reason === 'unit' ? new Unit() : unit;
      expect(
        service.take(target, reason !== 'students', reason === 'staff' ? 8 : 7),
      ).toBeUndefined();
      expect(service.take(unit, true, 7)).toBeUndefined();
    },
  );
});
