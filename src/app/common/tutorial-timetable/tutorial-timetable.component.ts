import {CalendarEvent} from 'angular-calendar';
import {addDays, addWeeks, format, isSameDay, isSameWeek, startOfWeek} from 'date-fns';
import {HttpErrorResponse} from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {toObservable, toSignal} from '@angular/core/rxjs-interop';
import {MatDialog} from '@angular/material/dialog';
import {
  BehaviorSubject,
  Observable,
  catchError,
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
  timer,
} from 'rxjs';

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
  highlighted?: boolean;
  onSelect?: () => void;
}>;

interface TimetableWeek {
  viewDate: Date;
  events: TutorialTimetableEvent[];
  excludeDays: number[];
  dayStartHour: number;
  dayEndHour: number;
  loading: boolean;
}

export interface UnitTimetableTutorial {
  id: number;
  unitId: number;
  unitCode: string;
  abbreviation: string;
  campus: string | null;
  campusName?: string | null;
  location: string;
  meetingDay?: string;
  meetingTime?: string;
  tutorName: string | null;
  startAt: string | null;
  endAt: string | null;
  tutorAccessibleFrom?: string | null;
  highlighted: boolean;
  tutorialStream?: string | null;
  numStudents?: number;
  capacity?: number;
}

const HIGHLIGHTED_COLOUR = {primary: '#1d4ed8', secondary: '#dbeafe'};
const MUTED_COLOUR = {primary: '#4b5563', secondary: '#f3f4f6'};

function duringWindow(start?: Date, end?: Date): Observable<boolean> {
  if (!start || !end) {
    return of(false);
  }

  return timer(0, 1000).pipe(
    map(() => {
      const now = Date.now();
      return start.getTime() <= now && now < end.getTime();
    }),
    distinctUntilChanged(),
  );
}

interface ScheduledTutorial {
  unitId: number;
  campus: string | null;
  startAt: string;
  endAt: string;
}

export function groupTimetableTutorials<T extends ScheduledTutorial>(tutorials: T[]): T[][] {
  const groups: Map<string, T[]> = new Map();
  for (const tutorial of tutorials) {
    const key = [tutorial.unitId, tutorial.campus, tutorial.startAt, tutorial.endAt].join('|');
    const group = groups.get(key);
    if (group) {
      group.push(tutorial);
    } else {
      groups.set(key, [tutorial]);
    }
  }
  return [...groups.values()];
}

export function timetableSlotTooltip(
  unitLabel: string,
  campusName: string | null,
  tutorials: {abbreviation: string; tutorName: string | null}[],
): string {
  const classes = [...tutorials]
    .sort((a, b) => a.abbreviation.localeCompare(b.abbreviation))
    .map(({abbreviation, tutorName}) =>
      tutorName ? `${abbreviation} · ${tutorName}` : abbreviation,
    );
  return [`${unitLabel} · ${campusName ?? 'No campus'}`, ...classes].join('\n');
}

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
  readonly week = input<TimetableWeek>();
  readonly loadWeek = input<(weekStart: string) => Observable<UnitTimetableTutorial[]>>();
  readonly weekChange = output<number>();
  readonly studentActions = input<TemplateRef<unknown>>();
  readonly staffActions = input<TemplateRef<unknown>>();

  private readonly dialog = inject(MatDialog);
  private readonly tutorialDetails = viewChild.required<TemplateRef<unknown>>('tutorialDetails');
  private readonly viewDate = new BehaviorSubject(new Date());

  readonly unitWeek = toSignal(
    combineLatest([toObservable(this.loadWeek), this.viewDate]).pipe(
      switchMap(([loadWeek, viewDate]) => {
        if (!loadWeek) {
          return of(null);
        }

        const weekStart = format(
          startOfWeek(viewDate, TUTORIAL_TIMETABLE_WEEK_OPTIONS),
          'yyyy-MM-dd',
        );
        const initial = {
          viewDate,
          events: [],
          unplaced: [],
          excludeDays: [0, 6],
          dayStartHour: 7,
          dayEndHour: 22,
        };

        return loadWeek(weekStart).pipe(
          map((tutorials) => ({
            viewDate,
            ...this.buildWeek(tutorials),
            loading: false,
            error: '',
          })),
          catchError((error: HttpErrorResponse) =>
            of({
              ...initial,
              loading: false,
              error:
                error.status === 403
                  ? 'You do not have permission to view this unit’s tutorial timetable.'
                  : 'Could not load the tutorial timetable.',
            }),
          ),
          startWith({...initial, loading: true, error: ''}),
        );
      }),
    ),
  );

  readonly calendar = computed(() => this.week() ?? this.unitWeek());
  readonly weekStart = computed(() =>
    startOfWeek(this.calendar().viewDate, TUTORIAL_TIMETABLE_WEEK_OPTIONS),
  );
  readonly weekEnd = computed(() => addDays(this.weekStart(), 6));

  get isCurrentWeek(): boolean {
    return isSameWeek(this.calendar().viewDate, new Date(), TUTORIAL_TIMETABLE_WEEK_OPTIONS);
  }

  changeWeek(offset: number): void {
    if (!this.loadWeek()) {
      this.weekChange.emit(offset);
      return;
    }

    this.viewDate.next(offset === 0 ? new Date() : addWeeks(this.viewDate.value, offset));
  }

  private buildWeek(tutorials: UnitTimetableTutorial[]) {
    const events: TutorialTimetableEvent[] = [];
    const placed = tutorials.filter((tutorial) => tutorial.startAt && tutorial.endAt);
    const unplaced = tutorials.filter((tutorial) => !tutorial.startAt || !tutorial.endAt);
    const visibleDays: Set<number> = new Set();
    let dayStartHour = 7;
    let dayEndHour = 22;

    for (const group of groupTimetableTutorials(placed)) {
      const {unitCode, campus, campusName, startAt, endAt} = group[0];
      const start = new Date(startAt);
      const end = new Date(endAt);
      const highlighted = group.some((tutorial) => tutorial.highlighted);
      const color = highlighted ? HIGHLIGHTED_COLOUR : MUTED_COLOUR;

      events.push({
        start,
        end,
        title: [unitCode, campus].filter(Boolean).join(' '),
        color,
        meta: {
          unitLabel: unitCode,
          campus,
          campusBadge: {background: color.primary, color: '#fff'},
          tutorialCount: group.length,
          highlighted,
          tooltip: timetableSlotTooltip(unitCode, campusName, group),
          onSelect: () => this.openSlot(group, start, end),
        },
      });
      visibleDays.add(start.getDay());
      visibleDays.add(end.getDay());
      dayStartHour = Math.min(dayStartHour, start.getHours());
      dayEndHour = Math.max(dayEndHour, isSameDay(start, end) ? end.getHours() : 23);
    }

    return {
      events: events.sort((a, b) => a.start.getTime() - b.start.getTime()),
      unplaced,
      excludeDays: [0, 6].filter((day) => !visibleDays.has(day)),
      dayStartHour,
      dayEndHour,
    };
  }

  openSlot(group: UnitTimetableTutorial[], start?: Date, end?: Date): void {
    const tutorials = [...group].sort(
      (a, b) =>
        Number(b.highlighted) - Number(a.highlighted) ||
        a.abbreviation.localeCompare(b.abbreviation),
    );
    const tutorAccessibleFrom = tutorials[0]?.tutorAccessibleFrom;
    const dialogRef = this.dialog.open(this.tutorialDetails(), {
      data: {
        tutorials,
        selected: signal<UnitTimetableTutorial | null>(
          tutorials.length === 1 ? tutorials[0] : null,
        ),
        start,
        end,
        endFormat: start && end && isSameDay(start, end) ? 'h:mm a' : 'EEEE d MMM, h:mm a',
        inSession$: duringWindow(start, end),
        canEnterRoom$: duringWindow(
          tutorAccessibleFrom ? new Date(tutorAccessibleFrom) : undefined,
          end,
        ),
        close: (): void => dialogRef.close(),
      },
    });
  }
}
