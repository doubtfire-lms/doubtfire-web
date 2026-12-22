import {CalendarEvent} from 'angular-calendar';
import {addDays, addWeeks, format, isSameWeek, startOfDay, startOfWeek} from 'date-fns';
import {HttpClient} from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  ViewEncapsulation,
} from '@angular/core';
import {BehaviorSubject, Subscription, catchError, finalize, of, switchMap} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';

interface TimetableTutorial {
  id: number;
  unitId: number;
  unitCode: string;
  unitName: string;
  teachingPeriod: string;
  breakLabel: string | null;
  abbreviation: string;
  meetingDay: string;
  meetingTime: string;
  meetingLocation: string;
  durationMinutes: number;
  campus: string | null;
  campusName: string | null;
  timezone: string;
  tutorName: string | null;
  startAt: string | null;
  endAt: string | null;
}

interface CampusBadge {
  background: string;
  color: string;
}

interface TimetableSlotMeta {
  unitLabel: string;
  breakLabel: string | null;
  campus: string | null;
  campusBadge: CampusBadge;
  tutorials: TimetableTutorial[];
}

type TimetableSlot = CalendarEvent<TimetableSlotMeta>;

interface FreeWindow {
  start: Date;
  end: Date;
  minutes: number;
  endsAtMidnight: boolean;
}

interface DaySummary {
  date: Date;
  isToday: boolean;
  hasSlots: boolean;
  tutorialCount: number;
  windows: FreeWindow[];
}

interface UnitLegend {
  unitId: number;
  label: string;
  unitName: string;
  colour: string;
  tutorialCount: number;
}

interface CampusLegend {
  key: string;
  label: string;
  name: string;
  badge: CampusBadge;
  tutorialCount: number;
}

interface TimetableStatus {
  busy: boolean;
  until: Date | null;
}

const WEEK_OPTIONS = {weekStartsOn: 1} as const;
const MIN_FREE_MINUTES = 30;
const BREAK_PALETTE = {primary: '#4b5563', secondary: '#e5e7eb'};

// Accent + tint pairs, assigned to units in code order
const UNIT_PALETTE: {primary: string; secondary: string}[] = [
  {primary: '#2563eb', secondary: '#eff6ff'},
  {primary: '#ea580c', secondary: '#fff7ed'},
  {primary: '#059669', secondary: '#ecfdf5'},
  {primary: '#7c3aed', secondary: '#f5f3ff'},
  {primary: '#db2777', secondary: '#fdf2f8'},
  {primary: '#ca8a04', secondary: '#fefce8'},
  {primary: '#0891b2', secondary: '#ecfeff'},
  {primary: '#dc2626', secondary: '#fef2f2'},
];

// Solid badges so campus reads differently from the tinted unit colour
const CAMPUS_PALETTE: CampusBadge[] = [
  {background: '#1e293b', color: '#ffffff'},
  {background: '#0f766e', color: '#ffffff'},
  {background: '#4338ca', color: '#ffffff'},
  {background: '#a16207', color: '#ffffff'},
  {background: '#be123c', color: '#ffffff'},
];
const NO_CAMPUS = 'No campus';

@Component({
  selector: 'f-timetable',
  templateUrl: 'timetable.component.html',
  styleUrls: ['timetable.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TimetableComponent implements OnInit, OnDestroy {
  public viewDate = new Date();
  public events: TimetableSlot[] = [];
  public days: DaySummary[] = [];
  public excludeDays: number[] = [0, 6];
  public legend: UnitLegend[] = [];
  public campusLegend: CampusLegend[] = [];
  public unplaced: TimetableTutorial[] = [];
  public status: TimetableStatus | null = null;
  public tutorialCount = 0;
  public dayStartHour = 7;
  public dayEndHour = 22;
  public loading = true;
  public error = false;

  public readonly timezoneLabel = this.describeLocalTimezone();

  private readonly weekRequests: BehaviorSubject<Date> = new BehaviorSubject(this.viewDate);
  private subscription?: Subscription;

  constructor(private httpClient: HttpClient) {}

  public ngOnInit(): void {
    this.subscription = this.weekRequests
      .pipe(
        switchMap((date) => {
          this.loading = true;
          this.error = false;
          const weekStart = format(startOfWeek(date, WEEK_OPTIONS), 'yyyy-MM-dd');
          return this.httpClient
            .get<TimetableTutorial[]>(`${API_URL}/admin/timetable`, {
              params: {week_start: weekStart},
            })
            .pipe(
              catchError(() => {
                this.error = true;
                return of(null);
              }),
              finalize(() => {
                this.loading = false;
              }),
            );
        }),
      )
      .subscribe((tutorials) => {
        if (tutorials) {
          this.buildTimetable(tutorials);
        }
      });
  }

  public ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  public get weekStart(): Date {
    return startOfWeek(this.viewDate, WEEK_OPTIONS);
  }

  public get weekEnd(): Date {
    return addDays(this.weekStart, 6);
  }

  public get isCurrentWeek(): boolean {
    return isSameWeek(this.viewDate, new Date(), WEEK_OPTIONS);
  }

  public changeWeek(offset: number): void {
    this.viewDate = offset === 0 ? new Date() : addWeeks(this.viewDate, offset);
    this.weekRequests.next(this.viewDate);
  }

  public slotTooltip(slot: TimetableSlot): string {
    const first = slot.meta.tutorials[0];
    const heading = `${slot.meta.unitLabel} · ${first.campusName ?? NO_CAMPUS}`;
    const classes = slot.meta.tutorials.map((tutorial) => {
      const tutor = tutorial.tutorName ? ` · ${tutorial.tutorName}` : '';
      return `${tutorial.abbreviation}${tutor}`;
    });
    return [heading, slot.meta.breakLabel, ...classes].filter(Boolean).join('\n');
  }

  public unplacedTooltip(tutorial: TimetableTutorial): string {
    return `${tutorial.meetingDay || 'No day'} ${tutorial.meetingTime || 'no time'} (${tutorial.timezone})`;
  }

  private buildTimetable(tutorials: TimetableTutorial[]): void {
    const placed = tutorials.filter((tutorial) => tutorial.startAt && tutorial.endAt);
    this.unplaced = tutorials.filter((tutorial) => !tutorial.startAt || !tutorial.endAt);
    this.tutorialCount = tutorials.length;

    // Units can share a code across teaching periods, so key them by id
    const units = [
      ...new Map(tutorials.map((tutorial) => [tutorial.unitId, tutorial])).values(),
    ].sort(
      (a, b) =>
        a.unitCode.localeCompare(b.unitCode) || a.teachingPeriod.localeCompare(b.teachingPeriod),
    );
    const unitIds = units.map((unit) => unit.unitId);
    const paletteFor = (unitId: number) =>
      UNIT_PALETTE[unitIds.indexOf(unitId) % UNIT_PALETTE.length];
    const labelFor = (tutorial: TimetableTutorial) =>
      units.filter((unit) => unit.unitCode === tutorial.unitCode).length > 1
        ? `${tutorial.unitCode} · ${tutorial.teachingPeriod}`
        : tutorial.unitCode;

    this.legend = units.map((unit) => ({
      unitId: unit.unitId,
      label: labelFor(unit),
      unitName: unit.unitName,
      colour: paletteFor(unit.unitId).primary,
      tutorialCount: tutorials.filter((tutorial) => tutorial.unitId === unit.unitId).length,
    }));

    const campusKeys = [...new Set(tutorials.map((tutorial) => tutorial.campus ?? NO_CAMPUS))].sort(
      (a, b) => a.localeCompare(b),
    );
    const badgeFor = (campus: string | null) =>
      CAMPUS_PALETTE[campusKeys.indexOf(campus ?? NO_CAMPUS) % CAMPUS_PALETTE.length];

    this.campusLegend = campusKeys.map((key) => {
      const campusTutorials = tutorials.filter(
        (tutorial) => (tutorial.campus ?? NO_CAMPUS) === key,
      );
      return {
        key,
        label: key,
        name: campusTutorials[0].campusName ?? NO_CAMPUS,
        badge: badgeFor(campusTutorials[0].campus),
        tutorialCount: campusTutorials.length,
      };
    });

    // Tutors share a time slot in many units, so one block per unit, campus and time
    const groups: Map<string, TimetableTutorial[]> = new Map();
    for (const tutorial of placed) {
      const key = [tutorial.unitId, tutorial.campus, tutorial.startAt, tutorial.endAt].join('|');
      groups.set(key, [...(groups.get(key) ?? []), tutorial]);
    }

    this.events = [...groups.values()]
      .map((group) => {
        const first = group[0];
        const palette = first.breakLabel ? BREAK_PALETTE : paletteFor(first.unitId);
        return {
          start: new Date(first.startAt),
          end: new Date(first.endAt),
          title: `${labelFor(first)} ${first.campus ?? ''}`.trim(),
          color: {primary: palette.primary, secondary: palette.secondary},
          meta: {
            unitLabel: labelFor(first),
            breakLabel: first.breakLabel,
            campus: first.campus,
            campusBadge: badgeFor(first.campus),
            tutorials: [...group].sort((a, b) => a.abbreviation.localeCompare(b.abbreviation)),
          },
        };
      })
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    this.updateVisibleHours();
    const allDays = this.summariseDays();
    // Weekends only show when a tutorial falls on them
    this.excludeDays = [0, 6].filter(
      (weekday) => !allDays.some((day) => day.date.getDay() === weekday && day.hasSlots),
    );
    this.days = allDays.filter((day) => !this.excludeDays.includes(day.date.getDay()));
    this.status = this.isCurrentWeek ? this.currentStatus() : null;
  }

  private updateVisibleHours(): void {
    let startHour = 7;
    let endHour = 22;
    for (const event of this.events) {
      startHour = Math.min(startHour, event.start.getHours());
      const crossesMidnight = startOfDay(event.end).getTime() !== startOfDay(event.start).getTime();
      endHour = Math.max(endHour, crossesMidnight ? 23 : event.end.getHours());
    }
    this.dayStartHour = startHour;
    this.dayEndHour = Math.min(endHour, 23);
  }

  private busyIntervals(from: Date, to: Date): {start: number; end: number}[] {
    const intervals = this.events
      .filter((event) => !event.meta.breakLabel)
      .map((event) => ({
        start: Math.max(event.start.getTime(), from.getTime()),
        end: Math.min(event.end.getTime(), to.getTime()),
      }))
      .filter((interval) => interval.end > interval.start)
      .sort((a, b) => a.start - b.start);

    const merged: {start: number; end: number}[] = [];
    for (const interval of intervals) {
      const last = merged[merged.length - 1];
      if (last && interval.start <= last.end) {
        last.end = Math.max(last.end, interval.end);
      } else {
        merged.push({...interval});
      }
    }
    return merged;
  }

  private summariseDays(): DaySummary[] {
    const today = startOfDay(new Date());
    return Array.from({length: 7}, (_, index) => {
      const dayStart = addDays(this.weekStart, index);
      const dayEnd = addDays(dayStart, 1);
      const slots = this.events.filter((event) => event.start >= dayStart && event.start < dayEnd);
      const windows: FreeWindow[] = [];
      let cursor = dayStart.getTime();

      for (const busy of [
        ...this.busyIntervals(dayStart, dayEnd),
        {start: dayEnd.getTime(), end: dayEnd.getTime()},
      ]) {
        const minutes = Math.round((busy.start - cursor) / 60_000);
        if (minutes >= MIN_FREE_MINUTES) {
          windows.push({
            start: new Date(cursor),
            end: new Date(busy.start),
            minutes,
            endsAtMidnight: busy.start === dayEnd.getTime(),
          });
        }
        cursor = Math.max(cursor, busy.end);
      }

      return {
        date: dayStart,
        isToday: dayStart.getTime() === today.getTime(),
        hasSlots: slots.length > 0,
        tutorialCount: slots
          .filter((event) => !event.meta.breakLabel)
          .reduce((total, event) => total + event.meta.tutorials.length, 0),
        windows,
      };
    });
  }

  private currentStatus(): TimetableStatus {
    const now = Date.now();
    const busy = this.busyIntervals(this.weekStart, addDays(this.weekStart, 7));
    const running = busy.find((interval) => interval.start <= now && interval.end > now);
    if (running) {
      return {busy: true, until: new Date(running.end)};
    }
    const next = busy.find((interval) => interval.start > now);
    return {busy: false, until: next ? new Date(next.start) : null};
  }

  private describeLocalTimezone(): string {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const abbreviation = new Intl.DateTimeFormat('en-AU', {timeZoneName: 'short'})
      .formatToParts(new Date())
      .find((part) => part.type === 'timeZoneName')?.value;
    return abbreviation ? `${zone} (${abbreviation})` : zone;
  }
}
