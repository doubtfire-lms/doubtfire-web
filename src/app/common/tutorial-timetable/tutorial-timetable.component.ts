import {CalendarEvent} from 'angular-calendar';
import {addDays, isSameWeek, startOfWeek} from 'date-fns';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  input,
  output,
} from '@angular/core';

export const TUTORIAL_TIMETABLE_WEEK_OPTIONS = {weekStartsOn: 1} as const;

export interface TimetableCampusBadge {
  background: string;
  color: string;
}

export type TutorialTimetableEvent = CalendarEvent<{
  unitLabel: string;
  campus: string | null;
  campusBadge: TimetableCampusBadge;
  tutorialCount: number;
  tooltip: string;
}>;

@Component({
  selector: 'f-tutorial-timetable',
  templateUrl: 'tutorial-timetable.component.html',
  styleUrls: ['tutorial-timetable.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  host: {class: 'block'},
})
export class TutorialTimetableComponent {
  readonly viewDate = input.required<Date>();
  readonly events = input.required<TutorialTimetableEvent[]>();
  readonly excludeDays = input.required<number[]>();
  readonly dayStartHour = input.required<number>();
  readonly dayEndHour = input.required<number>();
  readonly loading = input.required<boolean>();
  readonly weekChange = output<number>();

  readonly weekStart = computed(() =>
    startOfWeek(this.viewDate(), TUTORIAL_TIMETABLE_WEEK_OPTIONS),
  );
  readonly weekEnd = computed(() => addDays(this.weekStart(), 6));

  get isCurrentWeek(): boolean {
    return isSameWeek(this.viewDate(), new Date(), TUTORIAL_TIMETABLE_WEEK_OPTIONS);
  }
}
