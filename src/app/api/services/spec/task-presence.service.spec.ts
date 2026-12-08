import {BaseMixin} from '@rails/actioncable';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {Task} from 'src/app/api/models/task';
import {CableService} from '../cable.service';
import {TaskPresence, TaskPresenceService} from '../task-presence.service';
import {UserService} from '../user.service';

describe('TaskPresenceService', () => {
  const task = {project: {id: 1}, definition: {id: 2}} as Task;
  const tutor = {
    id: 7,
    first_name: 'Tess',
    last_name: 'Tutor',
    nickname: null,
    staff: true,
  };
  let service: TaskPresenceService;
  let mixin: BaseMixin;
  let perform: ReturnType<typeof vi.fn>;
  let unsubscribe: ReturnType<typeof vi.fn>;
  let subscribeTo: ReturnType<typeof vi.fn>;
  let latest: TaskPresence;

  beforeEach(() => {
    vi.useFakeTimers();
    perform = vi.fn();
    unsubscribe = vi.fn();
    subscribeTo = vi.fn((_identifier: object, created: BaseMixin) => {
      mixin = created;
      return {perform, unsubscribe};
    });

    TestBed.configureTestingModule({
      providers: [
        {provide: CableService, useValue: {subscribeTo}},
        {provide: UserService, useValue: {currentUser: {id: 1}}},
      ],
    });
    service = TestBed.inject(TaskPresenceService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function watch() {
    return service.presenceFor(task).subscribe((presence) => (latest = presence));
  }

  it('announces itself and asks others to announce once connected', () => {
    const subscription = watch();

    mixin.connected({reconnected: false});

    expect(subscribeTo).toHaveBeenCalledWith(
      {channel: 'TaskPresenceChannel', project_id: 1, task_definition_id: 2},
      expect.anything(),
    );
    expect(perform).toHaveBeenCalledWith('viewing');
    expect(perform).toHaveBeenCalledWith('hello');
    subscription.unsubscribe();
  });

  it('waits to subscribe when the task is opened in a hidden tab', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const subscription = watch();

    expect(subscribeTo).not.toHaveBeenCalled();

    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(subscribeTo).toHaveBeenCalledOnce();
    mixin.connected({reconnected: false});
    expect(perform.mock.calls.map(([action]) => action)).toEqual(['viewing', 'hello']);

    subscription.unsubscribe();
    perform.mockClear();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(perform).not.toHaveBeenCalled();
    hidden.mockRestore();
  });

  it('leaves on hide and resumes presence only after resubscribing on return', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const subscription = watch();
    const oldMixin = mixin;
    oldMixin.connected({reconnected: false});
    oldMixin.received({type: 'viewing', user: tutor});
    expect(latest.viewers).toHaveLength(1);
    perform.mockClear();

    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(unsubscribe).toHaveBeenCalledOnce();
    expect(latest.viewers).toHaveLength(0);
    vi.advanceTimersByTime(40_000);
    oldMixin.received({type: 'hello'});
    service.typing(task);
    expect(perform).not.toHaveBeenCalled();

    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(subscribeTo).toHaveBeenCalledTimes(2);
    mixin.connected({reconnected: false});
    oldMixin.received({type: 'hello'});
    expect(perform.mock.calls.map(([action]) => action)).toEqual(['viewing', 'hello']);

    vi.advanceTimersByTime(20_000);
    expect(perform.mock.calls.map(([action]) => action)).toEqual(['viewing', 'hello', 'viewing']);
    subscription.unsubscribe();
    expect(unsubscribe).toHaveBeenCalledTimes(2);
    hidden.mockRestore();
  });

  it('shares one cable subscription and closes it with the last watcher', () => {
    const first = watch();
    const second = watch();
    expect(subscribeTo).toHaveBeenCalledOnce();

    first.unsubscribe();
    expect(unsubscribe).not.toHaveBeenCalled();
    second.unsubscribe();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });

  it('shows typing users until 10 seconds pass without activity', () => {
    const subscription = watch();

    mixin.received({type: 'typing', user: tutor});
    expect(latest.typers.map((typer) => typer.user.name)).toEqual(['Tess Tutor']);
    expect(latest.viewers).toHaveLength(1);

    vi.advanceTimersByTime(10_000);
    expect(latest.typers).toHaveLength(0);
    expect(latest.viewers).toHaveLength(1);
    subscription.unsubscribe();
  });

  it('shows typing students without listing them as viewers', () => {
    const subscription = watch();

    mixin.received({type: 'typing', user: {...tutor, id: 8, staff: false}});

    expect(latest.typers).toHaveLength(1);
    expect(latest.viewers).toHaveLength(0);
    subscription.unsubscribe();
  });

  it('clears users who stop typing or leave', () => {
    const subscription = watch();

    mixin.received({type: 'typing', user: tutor});
    mixin.received({type: 'stopped_typing', user: tutor});
    expect(latest.typers).toHaveLength(0);

    mixin.received({type: 'left', user: tutor});
    expect(latest.viewers).toHaveLength(0);
    subscription.unsubscribe();
  });

  it('keeps a user visible while another tab still watches the task', () => {
    const subscription = watch();

    mixin.received({type: 'viewing', presence_id: 'tab-1', user: tutor});
    mixin.received({type: 'viewing', presence_id: 'tab-2', user: tutor});
    mixin.received({type: 'typing', presence_id: 'tab-1', user: tutor});
    mixin.received({type: 'typing', presence_id: 'tab-2', user: tutor});
    expect(latest.viewers).toHaveLength(1);
    expect(latest.typers).toHaveLength(1);

    mixin.received({type: 'left', presence_id: 'tab-1', user: tutor});
    expect(latest.viewers).toHaveLength(1);
    expect(latest.typers).toHaveLength(1);

    mixin.received({type: 'stopped_typing', presence_id: 'tab-2', user: tutor});
    expect(latest.typers).toHaveLength(0);
    expect(latest.viewers).toHaveLength(1);

    mixin.received({type: 'left', presence_id: 'tab-2', user: tutor});
    expect(latest.viewers).toHaveLength(0);
    subscription.unsubscribe();
  });

  it('reuses the loaded staff user so the avatar has their email', () => {
    const loadedTutor = {id: 7, email: 'tess@example.com'};
    const staffTask = {
      project: {id: 1, unit: {staffUsers: [loadedTutor]}},
      definition: {id: 2},
    } as unknown as Task;
    const subscription = service
      .presenceFor(staffTask)
      .subscribe((presence) => (latest = presence));

    mixin.received({type: 'viewing', user: tutor});

    expect(latest.viewers[0].user).toBe(loadedTutor);
    subscription.unsubscribe();
  });

  it('builds a user from the message when they are not loaded', () => {
    const subscription = watch();

    mixin.received({type: 'viewing', user: tutor});

    expect(latest.viewers[0].user.name).toBe('Tess Tutor');
    expect(latest.viewers[0].user.email).toBeUndefined();
    subscription.unsubscribe();
  });

  it('ignores its own activity', () => {
    const subscription = watch();

    mixin.received({type: 'typing', user: {...tutor, id: 1}});

    expect(latest.typers).toHaveLength(0);
    subscription.unsubscribe();
  });

  it('re-announces when another staff member arrives', () => {
    const subscription = watch();

    mixin.received({type: 'hello'});

    expect(perform).toHaveBeenCalledWith('viewing');
    subscription.unsubscribe();
  });

  it('throttles typing pings and only stops after typing was sent', () => {
    const subscription = watch();

    service.stoppedTyping(task);
    service.typing(task);
    service.typing(task);
    vi.advanceTimersByTime(3_000);
    service.typing(task);
    service.stoppedTyping(task);

    expect(perform.mock.calls.map(([action]) => action)).toEqual([
      'typing',
      'typing',
      'stopped_typing',
    ]);
    subscription.unsubscribe();
  });
});
