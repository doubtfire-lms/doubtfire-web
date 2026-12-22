import {DatePipe} from '@angular/common';
import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import type {TutorialReminder} from 'src/app/api/models/notification';

@Component({
  selector: 'f-tutorial-reminder-details',
  imports: [DatePipe],
  templateUrl: './tutorial-reminder-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TutorialReminderDetailsComponent {
  readonly room = input.required<TutorialReminder>();
  readonly showUnit = input(false);
}
