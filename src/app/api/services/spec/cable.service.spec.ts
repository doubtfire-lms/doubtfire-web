import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {BehaviorSubject} from 'rxjs';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {CABLE_CONSUMER_FACTORY, CableService} from '../cable.service';

interface Mixin {
  connected: (arg: {reconnected: boolean}) => void;
  disconnected: (arg: {willAttemptReconnect: boolean}) => void;
  received: (data: {event: string}) => void;
}

describe('CableService', () => {
  const identifier = {channel: 'TestChannel', id: 1};
  let service: CableService;
  let mixins: Mixin[];
  let create: ReturnType<typeof vi.fn>;
  let unsubscribe: ReturnType<typeof vi.fn>;
  let disconnect: ReturnType<typeof vi.fn>;
  let connect: ReturnType<typeof vi.fn>;
  let createConsumer: ReturnType<typeof vi.fn>;
  let liveUpdates: BehaviorSubject<boolean | null>;

  beforeEach(() => {
    mixins = [];
    unsubscribe = vi.fn();
    disconnect = vi.fn();
    connect = vi.fn();
    create = vi.fn((_params: object, mixin: Mixin) => {
      mixins.push(mixin);
      return {unsubscribe};
    });
    createConsumer = vi.fn(() => ({subscriptions: {create}, connect, disconnect}));
    liveUpdates = new BehaviorSubject<boolean | null>(true);

    TestBed.configureTestingModule({
      providers: [
        {provide: CABLE_CONSUMER_FACTORY, useValue: createConsumer},
        {
          provide: DoubtfireConstants,
          useValue: {HOST_URL: 'http://localhost', LiveUpdatesEnabled: liveUpdates},
        },
      ],
    });
    service = TestBed.inject(CableService);
  });

  function events(onReconnect?: string) {
    return service.channelEvents(identifier, (data: {event: string}) => data.event, onReconnect);
  }

  it('shares one subscription per identifier until the last observer unsubscribes', () => {
    const first = events().subscribe();
    const second = events().subscribe();

    expect(create).toHaveBeenCalledOnce();
    expect(create).toHaveBeenCalledWith(identifier, expect.any(Object));

    first.unsubscribe();
    expect(unsubscribe).not.toHaveBeenCalled();
    second.unsubscribe();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });

  it('keeps different identifiers separate', () => {
    events().subscribe();
    service.channelEvents({channel: 'OtherChannel'}, (data) => data).subscribe();

    expect(create).toHaveBeenCalledTimes(2);
  });

  it('emits received messages and the reconnect marker', () => {
    const received: string[] = [];
    events('reconnected').subscribe((event) => received.push(event));

    mixins[0].connected({reconnected: false});
    mixins[0].received({event: 'changed'});
    mixins[0].connected({reconnected: true});

    expect(received).toEqual(['changed', 'reconnected']);
  });

  it('resyncs each channel when only the first reconnect confirmation is marked', () => {
    const first: string[] = [];
    const second: string[] = [];
    events('reconnected').subscribe((event) => first.push(event));
    service
      .channelEvents(
        {channel: 'OtherChannel'},
        (data: {event: string}) => data.event,
        'reconnected',
      )
      .subscribe((event) => second.push(event));

    mixins[0].connected({reconnected: false});
    mixins[1].connected({reconnected: false});
    expect(first).toEqual([]);
    expect(second).toEqual([]);

    mixins[0].disconnected({willAttemptReconnect: true});
    mixins[1].disconnected({willAttemptReconnect: true});
    mixins[0].connected({reconnected: true});
    mixins[1].connected({reconnected: false});
    expect(first).toEqual(['reconnected']);
    expect(second).toEqual(['reconnected']);
  });

  it('resyncs after an interrupted first connection', () => {
    const received: string[] = [];
    events('reconnected').subscribe((event) => received.push(event));

    mixins[0].disconnected({willAttemptReconnect: true});
    mixins[0].connected({reconnected: false});

    expect(received).toEqual(['reconnected']);
  });

  it('skips the reconnect marker when none is given', () => {
    const received: string[] = [];
    events().subscribe((event) => received.push(event));

    mixins[0].connected({reconnected: true});

    expect(received).toEqual([]);
  });

  it('connects without putting credentials in the URL', () => {
    events().subscribe();

    expect(createConsumer.mock.calls[0][0]).toBe('http://localhost/cable');
  });

  it('waits for live updates to be enabled before opening a subscription', () => {
    liveUpdates.next(false);
    const subscription = events().subscribe();
    expect(createConsumer).not.toHaveBeenCalled();

    liveUpdates.next(true);
    expect(create).toHaveBeenCalledOnce();

    liveUpdates.next(false);
    expect(unsubscribe).toHaveBeenCalledOnce();
    subscription.unsubscribe();
  });

  it('requests token upkeep only for active task or project channels', () => {
    service.setUser(7, false);
    const notification = service
      .channelEvents({channel: 'NotificationChannel'}, (data) => data)
      .subscribe();
    expect(service.taskConnectionDemand).toBe(false);

    const task = service.channelEvents({channel: 'TaskChannel'}, (data) => data).subscribe();
    const project = service.channelEvents({channel: 'ProjectChannel'}, (data) => data).subscribe();
    expect(service.taskConnectionDemand).toBe(true);

    task.unsubscribe();
    expect(service.taskConnectionDemand).toBe(true);
    project.unsubscribe();
    expect(service.taskConnectionDemand).toBe(false);
    notification.unsubscribe();
  });

  it('stops requesting token upkeep when live updates are disabled', () => {
    service.setUser(7, false);
    const presence = service.subscribeTo({channel: 'TaskPresenceChannel'}, {});
    expect(service.taskConnectionDemand).toBe(true);

    liveUpdates.next(false);
    expect(service.taskConnectionDemand).toBe(false);

    liveUpdates.next(true);
    expect(service.taskConnectionDemand).toBe(true);
    presence.unsubscribe();
    expect(service.taskConnectionDemand).toBe(false);
  });

  it('starts a fresh connection after disconnecting', () => {
    events().subscribe();
    service.disconnect();
    events().subscribe();

    expect(disconnect).toHaveBeenCalledOnce();
    expect(createConsumer).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it('reconnects existing subscriptions when the same user rotates tokens', () => {
    service.setUser(7, false);
    events().subscribe();

    service.setUser(7, true);

    expect(disconnect).toHaveBeenCalledOnce();
    expect(connect).toHaveBeenCalledOnce();
    expect(createConsumer).toHaveBeenCalledOnce();
  });

  it('replaces the connection when this tab switches users', () => {
    service.setUser(7, false);
    events().subscribe();

    service.setUser(8, true);
    events().subscribe();

    expect(disconnect).toHaveBeenCalledOnce();
    expect(createConsumer).toHaveBeenCalledTimes(2);
  });

  it('suspends a tab when another tab signs in as a different user', () => {
    service.setUser(7, false);
    events().subscribe();

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'ontrack_cable_identity',
        newValue: JSON.stringify({userId: 8}),
      }),
    );
    events().subscribe();

    expect(disconnect).toHaveBeenCalledOnce();
    expect(create).toHaveBeenCalledOnce();

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'ontrack_cable_identity',
        newValue: JSON.stringify({userId: 7}),
      }),
    );

    expect(connect).toHaveBeenCalledOnce();
  });
});
