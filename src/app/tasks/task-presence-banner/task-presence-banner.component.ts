import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';
import {Subscription} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {PresenceUser, TaskPresenceService} from 'src/app/api/services/task-presence.service';

@Component({
  selector: 'f-task-presence-banner',
  templateUrl: './task-presence-banner.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskPresenceBannerComponent implements OnChanges, OnDestroy {
  @Input() task: Task;
  @Input() mode: 'viewing' | 'typing' = 'viewing';

  public viewers: PresenceUser[] = [];
  public typers: PresenceUser[] = [];
  private presenceSub?: Subscription;

  constructor(private taskPresenceService: TaskPresenceService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.task) {
      this.presenceSub?.unsubscribe();
      this.presenceSub = undefined;
      this.viewers = [];
      this.typers = [];
      if (this.task) {
        this.presenceSub = this.taskPresenceService.presenceFor(this.task).subscribe((presence) => {
          this.viewers = presence.viewers;
          this.typers = presence.typers;
        });
      }
    }
  }

  ngOnDestroy(): void {
    this.presenceSub?.unsubscribe();
  }

  public get people(): PresenceUser[] {
    return this.mode === 'typing' ? this.typers : this.viewers;
  }

  public get message(): string {
    const [first, ...others] = this.people;
    if (!first) {
      return '';
    }
    const action = this.mode === 'typing' ? 'typing' : 'currently viewing this task';
    if (others.length === 0) {
      return `${first.user.preferredName} is ${action}`;
    }
    const rest = others.length === 1 ? others[0].user.preferredName : `${others.length} others`;
    return `${first.user.preferredName} and ${rest} are ${action}`;
  }
}
