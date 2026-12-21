import {ChangeDetectionStrategy, Component, inject, input} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {TutorialReminderDetailsComponent} from './tutorial-reminder-details.component';
import {TutorialRemindersService} from './tutorial-reminders.service';

@Component({
  selector: 'f-tutorial-banner',
  imports: [MatButtonModule, MatIconModule, TutorialReminderDetailsComponent],
  templateUrl: './tutorial-banner.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutorialBannerComponent {
  readonly unitId = input<number>();
  readonly projectId = input<number>();
  readonly studentId = input<number>();
  protected readonly reminders = inject(TutorialRemindersService);
  protected readonly rooms = this.reminders.bannerRooms(
    this.unitId,
    this.projectId,
    this.studentId,
  );
}
