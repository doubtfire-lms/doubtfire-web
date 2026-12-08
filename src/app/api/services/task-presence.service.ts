import {Subscription as CableSubscription} from '@rails/actioncable';
import {Injectable, NgZone} from '@angular/core';
import {BehaviorSubject, EMPTY, Observable} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {User} from 'src/app/api/models/user/user';
import {CableService} from './cable.service';
import {UserService} from './user.service';

export interface PresenceUser {
  user: User;
  staff: boolean;
}

export interface TaskPresence {
  viewers: PresenceUser[];
  typers: PresenceUser[];
}

interface PresenceMessage {
  type: 'viewing' | 'typing' | 'stopped_typing' | 'left' | 'hello';
  presence_id?: string;
  user?: {
    id: number;
    first_name: string;
    last_name: string;
    nickname: string | null;
    staff: boolean;
  };
}

interface Expiring {
  entry: PresenceUser;
  expiresAt: number;
}

const HEARTBEAT_MS = 20_000;
const VIEWER_TTL_MS = 45_000;
const TYPING_TTL_MS = 10_000;
const TYPING_SEND_INTERVAL_MS = 3_000;
const SWEEP_MS = 1_000;

const EMPTY_PRESENCE: TaskPresence = {viewers: [], typers: []};

// One cable subscription per task, shared by the banner and the comments viewer
class PresenceRoom {
  public readonly state$: BehaviorSubject<TaskPresence> = new BehaviorSubject(EMPTY_PRESENCE);
  public consumers = 0;

  private readonly viewers: Map<string, Expiring> = new Map();
  private readonly typers: Map<string, Expiring> = new Map();
  private subscription?: CableSubscription;
  private readonly heartbeat: ReturnType<typeof setInterval>;
  private readonly sweeper: ReturnType<typeof setInterval>;
  private lastTypingSentAt = 0;
  private readonly onVisibilityChange = (): void => {
    if (document.hidden) {
      this.closeSubscription();
      this.viewers.clear();
      this.typers.clear();
      this.publish();
      return;
    }

    this.sweep();
    this.openSubscription();
  };

  constructor(
    private cable: CableService,
    private zone: NgZone,
    private myId: number,
    private task: Task,
  ) {
    this.openSubscription();

    this.heartbeat = this.zone.runOutsideAngular(() =>
      setInterval(() => {
        if (!document.hidden) {
          this.subscription?.perform('viewing');
        }
      }, HEARTBEAT_MS),
    );
    this.sweeper = this.zone.runOutsideAngular(() => setInterval(() => this.sweep(), SWEEP_MS));
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  private openSubscription(): void {
    if (document.hidden || this.subscription) {
      return;
    }

    const subscription = this.cable.subscribeTo(
      {
        channel: 'TaskPresenceChannel',
        project_id: this.task.project.id,
        task_definition_id: this.task.definition.id,
      },
      {
        connected: () => {
          if (document.hidden || this.subscription !== subscription) {
            return;
          }
          subscription.perform('viewing');
          subscription.perform('hello');
        },
        received: (message: PresenceMessage) => {
          if (!document.hidden && this.subscription === subscription) {
            this.receive(message);
          }
        },
      },
    );
    this.subscription = subscription;
  }

  private closeSubscription(): void {
    const subscription = this.subscription;
    this.subscription = undefined;
    this.lastTypingSentAt = 0;
    subscription?.unsubscribe();
  }

  public typing(): void {
    if (document.hidden || !this.subscription) {
      return;
    }
    const now = Date.now();
    if (now - this.lastTypingSentAt < TYPING_SEND_INTERVAL_MS) {
      return;
    }
    this.lastTypingSentAt = now;
    this.subscription.perform('typing');
  }

  public stoppedTyping(): void {
    if (this.lastTypingSentAt === 0) {
      return;
    }
    this.lastTypingSentAt = 0;
    if (!document.hidden) {
      this.subscription?.perform('stopped_typing');
    }
  }

  public close(): void {
    clearInterval(this.heartbeat);
    clearInterval(this.sweeper);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.closeSubscription();
    this.state$.complete();
  }

  private receive(message: PresenceMessage): void {
    if (message.type === 'hello') {
      this.subscription?.perform('viewing');
      return;
    }
    if (!message.user || message.user.id === this.myId) {
      return;
    }

    // Older API servers omit presence_id during rolling deployments.
    const id = message.presence_id ?? `user:${message.user.id}`;
    const entry =
      this.viewers.get(id)?.entry ??
      this.typers.get(id)?.entry ??
      this.toPresenceUser(message.user);
    const now = Date.now();

    switch (message.type) {
      case 'viewing':
        this.viewers.set(id, {entry, expiresAt: now + VIEWER_TTL_MS});
        break;
      case 'typing':
        // Students only ever appear as typing, never as viewers
        if (entry.staff) {
          this.viewers.set(id, {entry, expiresAt: now + VIEWER_TTL_MS});
        }
        this.typers.set(id, {entry, expiresAt: now + TYPING_TTL_MS});
        break;
      case 'stopped_typing':
        this.typers.delete(id);
        break;
      case 'left':
        this.viewers.delete(id);
        this.typers.delete(id);
        break;
    }
    this.publish();
  }

  private sweep(): void {
    const now = Date.now();
    let changed = false;
    for (const map of [this.viewers, this.typers]) {
      for (const [id, item] of map) {
        if (item.expiresAt <= now) {
          map.delete(id);
          changed = true;
        }
      }
    }
    if (changed) {
      this.publish();
    }
  }

  private publish(): void {
    const state: TaskPresence = {
      viewers: this.uniqueUsers(this.viewers),
      typers: this.uniqueUsers(this.typers),
    };
    this.zone.run(() => this.state$.next(state));
  }

  private uniqueUsers(entries: Map<string, Expiring>): PresenceUser[] {
    const users: Map<number, PresenceUser> = new Map();
    for (const {entry} of entries.values()) {
      users.set(entry.user.id, entry);
    }
    return [...users.values()];
  }

  // Reuse the loaded staff or student so the avatar has their email; unloaded group members get initials
  private toPresenceUser(data: PresenceMessage['user']): PresenceUser {
    const project = this.task.project;
    const known = [project?.student, ...(project?.unit?.staffUsers ?? [])].find(
      (candidate) => candidate?.id === data.id,
    );
    if (known) {
      return {user: known, staff: data.staff};
    }

    const user = new User();
    Object.assign(user, {
      id: data.id,
      firstName: data.first_name,
      lastName: data.last_name,
      nickname: data.nickname,
    });
    return {user, staff: data.staff};
  }
}

@Injectable({providedIn: 'root'})
export class TaskPresenceService {
  private readonly rooms: Map<string, PresenceRoom> = new Map();

  constructor(
    private cable: CableService,
    private userService: UserService,
    private zone: NgZone,
  ) {}

  // Announces the current user on the task while subscribed; only staff receive others' activity
  public presenceFor(task: Task): Observable<TaskPresence> {
    const key = this.keyFor(task);
    if (!key) {
      return EMPTY;
    }

    return new Observable<TaskPresence>((subscriber) => {
      let room = this.rooms.get(key);
      if (!room) {
        room = new PresenceRoom(this.cable, this.zone, this.userService.currentUser?.id, task);
        this.rooms.set(key, room);
      }
      room.consumers += 1;
      const inner = room.state$.subscribe(subscriber);

      return () => {
        inner.unsubscribe();
        room.consumers -= 1;
        if (room.consumers === 0) {
          room.close();
          this.rooms.delete(key);
        }
      };
    });
  }

  public typing(task: Task): void {
    this.roomFor(task)?.typing();
  }

  public stoppedTyping(task: Task): void {
    this.roomFor(task)?.stoppedTyping();
  }

  private roomFor(task: Task): PresenceRoom | undefined {
    const key = this.keyFor(task);
    return key ? this.rooms.get(key) : undefined;
  }

  private keyFor(task: Task): string | null {
    const projectId = task?.project?.id;
    const taskDefinitionId = task?.definition?.id;
    return projectId && taskDefinitionId ? `${projectId}:${taskDefinitionId}` : null;
  }
}
