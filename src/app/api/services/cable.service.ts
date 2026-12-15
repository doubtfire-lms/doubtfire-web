import {BaseMixin, Consumer, Subscription, createConsumer} from '@rails/actioncable';
import {Inject, Injectable, InjectionToken, NgZone, OnDestroy} from '@angular/core';
import {BehaviorSubject, EMPTY, Observable, distinctUntilChanged, share} from 'rxjs';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

export type ChannelIdentifier = {channel: string} & Record<string, string | number>;

// Injected so specs can swap it; vi.mock misses packages the Angular test builder bundles
export const CABLE_CONSUMER_FACTORY: InjectionToken<typeof createConsumer> = new InjectionToken(
  'CABLE_CONSUMER_FACTORY',
  {providedIn: 'root', factory: () => createConsumer},
);

// The app's single Action Cable connection; channel-specific helpers live with their features
@Injectable({providedIn: 'root'})
export class CableService implements OnDestroy {
  private readonly IDENTITY_KEY = 'ontrack_cable_identity';
  private consumer: Consumer;
  private readonly channels: Map<string, Observable<unknown>> = new Map();
  private activeTaskSubscriptions = 0;
  private readonly taskConnectionDemandSubject = new BehaviorSubject(false);
  public readonly taskConnectionDemand$ = this.taskConnectionDemandSubject.asObservable();
  public get taskConnectionDemand(): boolean {
    return this.taskConnectionDemandSubject.value;
  }
  private userId: number | null = null;
  private suspended = false;
  private readonly onIdentityChange = (event: StorageEvent): void => {
    if (event.key !== this.IDENTITY_KEY || !event.newValue || this.userId === null) {
      return;
    }

    try {
      const {userId} = JSON.parse(event.newValue) as {userId: number | null};
      if (userId !== this.userId) {
        this.suspended = true;
        this.consumer?.disconnect();
      } else if (this.suspended) {
        this.suspended = false;
        this.consumer?.connect();
      } else {
        this.reconnect();
      }
      this.updateTaskConnectionDemand();
    } catch {
      // Another script may write invalid storage data; keep the current connection.
    }
  };

  constructor(
    private constants: DoubtfireConstants,
    private zone: NgZone,
    @Inject(CABLE_CONSUMER_FACTORY) private consumerFactory: typeof createConsumer,
  ) {
    window.addEventListener('storage', this.onIdentityChange);
  }

  public ngOnDestroy(): void {
    window.removeEventListener('storage', this.onIdentityChange);
    this.disconnect();
    this.taskConnectionDemandSubject.complete();
  }

  public setUser(userId: number, tokenChanged: boolean): void {
    if (this.userId !== null && this.userId !== userId) {
      this.disconnect();
    } else if (this.suspended) {
      this.consumer?.connect();
    } else if (tokenChanged) {
      this.reconnect();
    }

    this.userId = userId;
    this.suspended = false;
    this.updateTaskConnectionDemand();
    this.announceIdentity();
  }

  private reconnect(): void {
    if (this.consumer) {
      this.consumer.disconnect();
      this.consumer.connect();
    }
  }

  private announceIdentity(): void {
    try {
      localStorage.setItem(
        this.IDENTITY_KEY,
        JSON.stringify({userId: this.userId, changedAt: Date.now(), nonce: Math.random()}),
      );
    } catch {
      // Storage may be unavailable in an embedded browser; authentication still works.
    }
  }

  /**
   * Receive-only channel events. One server subscription per identifier, shared by all
   * observers and closed when the last one unsubscribes. When onReconnect is given it is
   * emitted after a reconnect, since messages may have been missed while disconnected.
   */
  public channelEvents<M, T>(
    identifier: ChannelIdentifier,
    toEvent: (data: M) => T,
    onReconnect?: T,
    onConnectionChange?: (connected: boolean) => void,
  ): Observable<T> {
    if (this.suspended) {
      return EMPTY;
    }

    const key = JSON.stringify(identifier);
    const existing = this.channels.get(key) as Observable<T>;
    if (existing) {
      return existing;
    }

    const events$ = new Observable<T>((subscriber) => {
      const emit = (event: T) => this.zone.run(() => subscriber.next(event));
      let hasConnected = false;
      let connectionInterrupted = false;
      const subscription = this.subscribeTo(identifier, {
        connected: ({reconnected}) => {
          // Action Cable marks only the first confirmed channel as reconnected.
          const shouldResync = reconnected || hasConnected || connectionInterrupted;
          hasConnected = true;
          connectionInterrupted = false;
          if (onConnectionChange) {
            this.zone.run(() => onConnectionChange(true));
          }
          if (shouldResync && onReconnect !== undefined) {
            emit(onReconnect);
          }
        },
        disconnected: () => {
          connectionInterrupted = true;
          if (onConnectionChange) {
            this.zone.run(() => onConnectionChange(false));
          }
        },
        rejected: () => {
          connectionInterrupted = true;
          if (onConnectionChange) {
            this.zone.run(() => onConnectionChange(false));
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

  // Wait for the API setting before opening any channel, including presence channels.
  public subscribeTo(identifier: ChannelIdentifier, mixin: BaseMixin): Subscription {
    if (this.suspended) {
      return {
        identifier: JSON.stringify(identifier),
        perform: () => false,
        send: () => false,
        unsubscribe: () => undefined,
      } as Subscription;
    }

    let active: Subscription | undefined;
    const taskChannel = ['TaskChannel', 'ProjectChannel', 'TaskPresenceChannel'].includes(
      identifier.channel,
    );
    const updateActiveTaskSubscriptions = (change: number): void => {
      if (taskChannel) {
        this.activeTaskSubscriptions += change;
        this.updateTaskConnectionDemand();
      }
    };
    const settingSubscription = this.constants.LiveUpdatesEnabled.pipe(
      distinctUntilChanged(),
    ).subscribe((enabled) => {
      if (enabled === true && !active) {
        active = this.zone.runOutsideAngular(() =>
          this.getConsumer().subscriptions.create(identifier, mixin),
        );
        updateActiveTaskSubscriptions(1);
      } else if (enabled !== true && active) {
        active.unsubscribe();
        active = undefined;
        updateActiveTaskSubscriptions(-1);
        mixin.disconnected?.({willAttemptReconnect: false});
      }
    });

    const proxy = {
      identifier: JSON.stringify(identifier),
      perform: (action: string, data?: object) => active?.perform(action, data) ?? false,
      send: (data: unknown) => active?.send(data) ?? false,
      unsubscribe: () => {
        settingSubscription.unsubscribe();
        if (active) {
          active.unsubscribe();
          updateActiveTaskSubscriptions(-1);
        }
        active = undefined;
        return proxy;
      },
    };
    return proxy as Subscription;
  }

  public disconnect(): void {
    this.consumer?.disconnect();
    this.consumer = null;
    this.channels.clear();
  }

  public clearUser(): void {
    this.disconnect();
    this.userId = null;
    this.suspended = false;
    this.updateTaskConnectionDemand();
    this.announceIdentity();
  }

  private updateTaskConnectionDemand(): void {
    const demand = this.userId !== null && !this.suspended && this.activeTaskSubscriptions > 0;
    if (demand !== this.taskConnectionDemandSubject.value) {
      this.taskConnectionDemandSubject.next(demand);
    }
  }

  private getConsumer(): Consumer {
    this.consumer ??= this.consumerFactory(`${this.constants.HOST_URL}/cable`);
    return this.consumer;
  }
}
