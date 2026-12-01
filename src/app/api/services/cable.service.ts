import {BaseMixin, Consumer, Subscription, createConsumer} from '@rails/actioncable';
import {Inject, Injectable, InjectionToken, NgZone} from '@angular/core';
import {Observable, share} from 'rxjs';
import {UserService} from 'src/app/api/services/user.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

export type ChannelIdentifier = {channel: string} & Record<string, string | number>;

// Injected so specs can swap it; vi.mock misses packages the Angular test builder bundles
export const CABLE_CONSUMER_FACTORY: InjectionToken<typeof createConsumer> = new InjectionToken(
  'CABLE_CONSUMER_FACTORY',
  {providedIn: 'root', factory: () => createConsumer},
);

// The app's single Action Cable connection; channel-specific helpers live with their features
@Injectable({providedIn: 'root'})
export class CableService {
  private consumer: Consumer;
  private readonly channels: Map<string, Observable<unknown>> = new Map();

  constructor(
    private constants: DoubtfireConstants,
    private userService: UserService,
    private zone: NgZone,
    @Inject(CABLE_CONSUMER_FACTORY) private consumerFactory: typeof createConsumer,
  ) {}

  /**
   * Receive-only channel events. One server subscription per identifier, shared by all
   * observers and closed when the last one unsubscribes. When onReconnect is given it is
   * emitted after a reconnect, since messages may have been missed while disconnected.
   */
  public channelEvents<M, T>(
    identifier: ChannelIdentifier,
    toEvent: (data: M) => T,
    onReconnect?: T,
  ): Observable<T> {
    const key = JSON.stringify(identifier);
    const existing = this.channels.get(key) as Observable<T>;
    if (existing) {
      return existing;
    }

    const events$ = new Observable<T>((subscriber) => {
      const emit = (event: T) => this.zone.run(() => subscriber.next(event));
      const subscription = this.subscribeTo(identifier, {
        connected: ({reconnected}) => {
          if (reconnected && onReconnect !== undefined) {
            emit(onReconnect);
          }
        },
        received: (data: M) => emit(toEvent(data)),
      });

      return () => {
        subscription.unsubscribe();
        if (this.channels.get(key) === events$) {
          this.channels.delete(key);
        }
      };
    }).pipe(share());

    this.channels.set(key, events$);
    return events$;
  }

  // For channels that also send; outside the zone so pings and reconnect timers skip change detection
  public subscribeTo(identifier: ChannelIdentifier, mixin: BaseMixin): Subscription {
    return this.zone.runOutsideAngular(() =>
      this.getConsumer().subscriptions.create(identifier, mixin),
    );
  }

  public disconnect(): void {
    this.consumer?.disconnect();
    this.consumer = null;
    this.channels.clear();
  }

  private getConsumer(): Consumer {
    // The URL is rebuilt on each reconnect so it picks up a refreshed token
    this.consumer ??= this.consumerFactory(() => this.cableUrl());
    return this.consumer;
  }

  private cableUrl(): string {
    const user = this.userService.currentUser;
    const params = new URLSearchParams({
      username: user?.username ?? '',
      auth_token: user?.authenticationToken ?? '',
    });

    return `${this.constants.HOST_URL}/cable?${params.toString()}`;
  }
}
