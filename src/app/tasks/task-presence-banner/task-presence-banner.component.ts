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

  public viewers: PresenceUser[] = [];
  private presenceSub: Subscription;

  constructor(private taskPresenceService: TaskPresenceService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.task) {
      this.presenceSub?.unsubscribe();
      this.viewers = [];
      this.presenceSub = this.taskPresenceService
        .presenceFor(this.task)
        .subscribe((presence) => (this.viewers = presence.viewers));
    }
  }

  ngOnDestroy(): void {
    this.presenceSub?.unsubscribe();
  }

  public get message(): string {
    const [first, ...others] = this.viewers;
    if (!first) {
      return '';
    }
    if (others.length === 0) {
      return `${first.user.preferredName} is currently viewing this task`;
    }
    const rest = others.length === 1 ? others[0].user.preferredName : `${others.length} others`;
    return `${first.user.preferredName} and ${rest} are currently viewing this task`;
  }
}
