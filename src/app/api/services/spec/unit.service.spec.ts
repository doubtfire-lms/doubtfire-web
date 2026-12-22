import {describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {Observable, Subscriber, of} from 'rxjs';
import {Unit} from 'src/app/api/models/doubtfire-model';
import {TaskDefinitionService} from '../task-definition.service';
import {TaskPrerequisiteService} from '../task-prerequisite.service';
import {UnitService} from '../unit.service';

describe('UnitService', () => {
  function setup(httpClient: HttpClient) {
    const prerequisites = new TaskPrerequisiteService(httpClient);
    const definitions = new TaskDefinitionService(
      httpClient,
      {} as never,
      prerequisites,
      {} as never,
      {} as never,
    );
    const service = new UnitService(
      httpClient,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      definitions,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      prerequisites,
    );
    return {service, prerequisites};
  }

  it('maps active Program roles by child staff id and clears them on unlink', () => {
    const {service} = setup({} as HttpClient);
    const unit = service.buildInstance({
      id: 42,
      program_id: 7,
      inherited_records: {UnitRole: [10, 11]},
      program_staff_roles: {10: 'Tutor'},
    });
    expect(unit.inherits('UnitRole', 11)).toBe(true);
    expect(unit.programStaffRoles[10]).toBe('Tutor');
    expect(unit.programStaffRoles[11]).toBeUndefined();

    unit.updateFromJson(
      {program_id: null, inherited_records: {}, program_staff_roles: {}},
      service.mapping,
    );
    expect(unit.inherits('UnitRole', 11)).toBe(false);
    expect(unit.programStaffRoles[10]).toBeUndefined();
  });

  it('caches embedded prerequisites, including empty lists, for one hour per task', () => {
    vi.useFakeTimers();
    try {
      const hour = 60 * 60 * 1000;
      const get = vi.fn(() => of([]));
      const {service, prerequisites} = setup({get} as unknown as HttpClient);
      const link = {id: 7, task_definition_id: 2, prerequisite_id: 1, task_status: 'discuss'};
      const unit = service.buildInstance({
        id: 42,
        task_definitions: [
          {id: 2, task_prerequisites: [link]},
          {id: 1, task_prerequisites: []},
        ],
      });
      const first = unit.taskDef(1);
      const second = unit.taskDef(2);
      const cached = second.taskPrerequisitesCache.currentValues[0];
      expect(cached.taskDefinition).toBe(second);
      expect(cached.prerequisite).toBe(first);
      expect(cached.taskStatus).toBe('discuss');

      vi.advanceTimersByTime(hour - 1);
      prerequisites.loadForTask(first).subscribe();
      prerequisites.loadForTask(second).subscribe();
      expect(get).not.toHaveBeenCalled();

      vi.advanceTimersByTime(2);
      prerequisites.loadForTask(second).subscribe();
      expect(get).toHaveBeenCalledOnce();
      expect(get).toHaveBeenCalledWith(
        expect.stringContaining('/units/42/task_definitions/2/prerequisites'),
        expect.anything(),
      );
      expect(second.taskPrerequisitesCache.currentValues).toEqual([]);

      vi.advanceTimersByTime(hour - 1);
      prerequisites.loadForTask(second).subscribe();
      expect(get).toHaveBeenCalledOnce();
      prerequisites.loadForTask(first).subscribe();
      expect(get).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it('fetches missing prerequisite data and replaces it on a full unit refresh', () => {
    const link = {id: 7, task_definition_id: 2, prerequisite_id: 1, task_status: 'complete'};
    const get = vi.fn(() => of([link]));
    const {service, prerequisites} = setup({get} as unknown as HttpClient);
    const unit = service.buildInstance({id: 42, task_definitions: [{id: 1}, {id: 2}]});
    const second = unit.taskDef(2);
    prerequisites.loadForTask(second).subscribe();
    expect(get).toHaveBeenCalledOnce();
    expect(second.taskPrerequisitesCache.currentValues[0].prerequisite).toBe(unit.taskDef(1));

    unit.updateFromJson({task_definitions: [{id: 2, task_prerequisites: []}]}, service.mapping);
    prerequisites.loadForTask(second).subscribe();
    expect(second.taskPrerequisitesCache.currentValues).toEqual([]);
    expect(get).toHaveBeenCalledOnce();
  });

  it('posts staff extensions to the unit endpoint with the supplied payload', () => {
    const response = {id: 'job-1'};
    const httpClient = {post: vi.fn(() => of(response))} as unknown as HttpClient;
    const {service} = setup(httpClient);
    const unit = Object.assign(new Unit(), {id: 42});
    const payload = {
      project_ids: [7],
      task_definition_id: 3,
      weeks_requested: 1,
      comment: 'Approved',
    };

    service.grantExtension(unit, payload).subscribe((result) => expect(result).toBe(response));

    expect(vi.mocked(httpClient.post).mock.calls[0][0]).toBe(
      'http://localhost:3000/api/units/42/task-extensions',
    );
    expect(vi.mocked(httpClient.post).mock.calls[0][1]).toBe(payload);
  });

  it('keeps a detail request alive and reuses it after the first subscriber leaves', () => {
    const {service} = setup({} as HttpClient);
    const unit = new Unit();
    unit.id = 42;

    let observer!: Subscriber<Unit>;
    let sourceSubscriptions = 0;
    let sourceUnsubscriptions = 0;
    const source: Observable<Unit> = new Observable((sourceObserver) => {
      observer = sourceObserver;
      sourceSubscriptions += 1;
      return () => {
        sourceUnsubscriptions += 1;
      };
    });
    const fetch = vi.spyOn(service, 'fetch').mockReturnValue(source);

    const firstSubscription = service.loadDetails(unit.id).subscribe();
    firstSubscription.unsubscribe();

    expect(sourceSubscriptions).toBe(1);
    expect(sourceUnsubscriptions).toBe(0);

    let loadedUnit!: Unit;
    service.loadDetails(unit.id).subscribe((result) => (loadedUnit = result));

    expect(sourceSubscriptions).toBe(1);
    expect(fetch).toHaveBeenCalledTimes(1);

    observer.next(unit);
    observer.complete();

    expect(loadedUnit).toBe(unit);
    expect(sourceUnsubscriptions).toBe(1);
  });
});
