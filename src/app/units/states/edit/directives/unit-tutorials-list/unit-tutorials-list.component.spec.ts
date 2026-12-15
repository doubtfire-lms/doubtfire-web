import {describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {Subject} from 'rxjs';
import {TutorialStreamService, Unit} from 'src/app/api/models/doubtfire-model';
import {UnitTutorialsListComponent} from './unit-tutorials-list.component';

describe('UnitTutorialsListComponent stream editing', () => {
  const original = {name: 'Workshop', abbreviation: 'WS', category: 'timetable'};
  const edits = {name: 'Review', abbreviation: 'REV', category: 'feedback'};

  function setup() {
    const response: Subject<object> = new Subject();
    const put = vi.fn(() => response);
    const service = new TutorialStreamService({put} as unknown as HttpClient);
    const component = new UnitTutorialsListComponent(
      service,
      {} as never,
      {} as never,
      {success: vi.fn(), error: vi.fn()} as never,
    );
    const stream = service.buildInstance({...original, id: 1});
    component.unit = new Unit();
    component.unit.id = 42;
    component.unit.tutorialStreamsCache.add(stream);
    component.stream = stream;
    component.editStream();
    return {component, stream, response, put};
  }

  it('leaves the cached stream unchanged when leaving the tab without saving', () => {
    const {component, stream, put} = setup();
    Object.assign(component.streamDraft, edits);
    component.ngOnDestroy();

    expect(stream).toMatchObject(original);
    expect(put).not.toHaveBeenCalled();
  });

  it('keeps a failed edit in the draft for correction', () => {
    const {component, stream, response} = setup();
    Object.assign(component.streamDraft, edits);
    component.saveStream();
    response.error({error: 'Abbreviation already in use'});

    expect(stream).toMatchObject(original);
    expect(component.streamDraft).toEqual(edits);
    expect(component.savingStream).toBe(false);
  });

  it('renames the same cached stream only after the server confirms the update', () => {
    const {component, stream, response, put} = setup();
    const cache = component.unit.tutorialStreamsCache;
    Object.assign(component.streamDraft, edits);
    component.saveStream();

    expect(put).toHaveBeenCalledWith(
      expect.stringContaining('/units/42/tutorial_streams/WS'),
      edits,
      expect.anything(),
    );
    expect(stream).toMatchObject(original);
    expect(cache.get('WS')).toBe(stream);

    response.next(edits);
    response.complete();
    expect(component.streamDraft).toBeNull();
    expect(stream).toMatchObject(edits);
    expect(cache.get('REV')).toBe(stream);
    expect(cache.has('WS')).toBe(false);
  });

  it('can clear just the category', () => {
    const {component, put, response, stream} = setup();
    component.streamDraft.category = 'unclassified';
    component.saveStream();

    expect(put).toHaveBeenCalledWith(
      expect.anything(),
      {category: 'unclassified'},
      expect.anything(),
    );
    response.next({category: 'unclassified'});
    response.complete();
    expect(stream).toMatchObject({...original, category: 'unclassified'});
  });
});
