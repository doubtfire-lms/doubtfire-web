import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {UserService} from 'src/app/api/services/user.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {CABLE_CONSUMER_FACTORY, CableService} from '../cable.service';

interface Mixin {
  connected: (arg: {reconnected: boolean}) => void;
  received: (data: {event: string}) => void;
}

describe('CableService', () => {
  const identifier = {channel: 'TestChannel', id: 1};
  let service: CableService;
  let mixins: Mixin[];
  let create: ReturnType<typeof vi.fn>;
  let unsubscribe: ReturnType<typeof vi.fn>;
  let disconnect: ReturnType<typeof vi.fn>;
  let createConsumer: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mixins = [];
    unsubscribe = vi.fn();
    disconnect = vi.fn();
    create = vi.fn((_params: object, mixin: Mixin) => {
      mixins.push(mixin);
      return {unsubscribe};
    });
    createConsumer = vi.fn(() => ({subscriptions: {create}, disconnect}));

    TestBed.configureTestingModule({
      providers: [
        {provide: CABLE_CONSUMER_FACTORY, useValue: createConsumer},
        {provide: DoubtfireConstants, useValue: {HOST_URL: 'http://localhost'}},
        {
          provide: UserService,
          useValue: {currentUser: {username: 'student', authenticationToken: 'token'}},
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

  it('skips the reconnect marker when none is given', () => {
    const received: string[] = [];
    events().subscribe((event) => received.push(event));

    mixins[0].connected({reconnected: true});

    expect(received).toEqual([]);
  });

  it('connects with the current user token', () => {
    events().subscribe();

    const url = createConsumer.mock.calls[0][0] as () => string;
    expect(url()).toBe('http://localhost/cable?username=student&auth_token=token');
  });

  it('starts a fresh connection after disconnecting', () => {
    events().subscribe();
    service.disconnect();
    events().subscribe();

    expect(disconnect).toHaveBeenCalledOnce();
    expect(createConsumer).toHaveBeenCalledTimes(2);
    expect(create).toHaveBeenCalledTimes(2);
  });
});
