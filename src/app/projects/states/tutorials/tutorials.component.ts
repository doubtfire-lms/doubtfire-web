import {HttpClient} from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import {MatSort} from '@angular/material/sort';
import {MatTableDataSource} from '@angular/material/table';
import {ActivatedRoute} from '@angular/router';
import {BehaviorSubject, Observable, filter, map, of, switchMap, tap} from 'rxjs';
import {Project, Tutorial} from 'src/app/api/models/doubtfire-model';
import {TutorialService} from 'src/app/api/services/tutorial.service';
import {UnitTimetableTutorial} from 'src/app/common/tutorial-timetable/tutorial-timetable.component';
import API_URL from 'src/app/config/constants/apiUrl';

interface StudentTimetableEntry extends Omit<UnitTimetableTutorial, 'location' | 'highlighted'> {
  meetingLocation: string;
  room: {location_label: string} | null;
}

@Component({
  selector: 'f-tutorials',
  templateUrl: './tutorials.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TutorialsComponent implements OnInit {
  @Input() public project$: Observable<Project>;

  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly tutorialService = inject(TutorialService);
  private readonly refreshWeek: BehaviorSubject<void> = new BehaviorSubject(undefined);

  view: 'list' | 'timetable' = 'timetable';
  readonly dataSource: MatTableDataSource<Tutorial> = new MatTableDataSource();
  readonly displayedColumns: string[] = [
    'stream',
    'campus',
    'code',
    'day',
    'time',
    'room',
    'tutor',
    'actions',
  ];

  readonly saving = signal(false);
  tutorials$: Observable<{
    project: Project;
    loadWeek: (weekStart: string) => Observable<UnitTimetableTutorial[]>;
  }>;

  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    this.dataSource.sort = sort ?? null;
  }

  ngOnInit(): void {
    this.dataSource.sortingDataAccessor = (tutorial, column) => {
      switch (column) {
        case 'stream':
          return tutorial.tutorialStream?.name ?? '';
        case 'campus':
          return tutorial.campus?.name ?? '';
        case 'code':
          return tutorial.abbreviation;
        case 'day':
          return tutorial.meetingDay;
        case 'time':
          return this.shortTime(tutorial.meetingTime);
        case 'room':
          return tutorial.displayLocation;
        case 'tutor':
          return tutorial.tutorName;
        default:
          return '';
      }
    };

    const project$ = this.project$ ?? of(this.route.parent?.snapshot.data.project as Project);
    this.tutorials$ = project$.pipe(
      filter((project) => !!project?.unit),
      tap((project) => this.updateList(project)),
      map((project) => ({
        project,
        loadWeek: (weekStart: string) => this.loadWeek(project, weekStart),
      })),
    );
  }

  private updateList(project: Project): void {
    this.dataSource.data = project.unit.tutorials.filter(
      (tutorial) =>
        !project.campus?.id ||
        !tutorial.campus ||
        tutorial.campus.id === project.campus.id ||
        project.isEnrolledIn(tutorial),
    );
  }

  shortTime(meetingTime: string | null | undefined): string {
    const [hours, minutes] = meetingTime?.split(':') ?? [];
    if (!hours || !minutes) {
      return meetingTime ?? '';
    }

    const formattedHours = hours.padStart(2, '0');
    const formattedMinutes = minutes.padStart(2, '0');

    return `${formattedHours}:${formattedMinutes}`;
  }

  private loadWeek(project: Project, weekStart: string): Observable<UnitTimetableTutorial[]> {
    return this.refreshWeek.pipe(
      switchMap(() =>
        this.http.get<StudentTimetableEntry[]>(
          `${API_URL}/projects/${project.id}/tutorials/timetable`,
          {params: {week_start: weekStart}},
        ),
      ),
      map((entries) =>
        entries.map(({meetingLocation, room, ...tutorial}) => ({
          ...tutorial,
          location: room?.location_label || meetingLocation,
          highlighted: project.tutorials.some((enrolment) => enrolment.id === tutorial.id),
        })),
      ),
    );
  }

  canEnrol(tutorial: Pick<UnitTimetableTutorial, 'capacity' | 'numStudents'>): boolean {
    return tutorial.capacity === -1 || tutorial.capacity > tutorial.numStudents;
  }

  changeEnrolment(
    project: Project,
    entry: Tutorial | UnitTimetableTutorial,
    close?: () => void,
  ): void {
    const tutorial = project.unit.tutorialFromId(entry.id);
    if (!tutorial || !project.unit.allowStudentChangeTutorial || this.saving()) {
      return;
    }

    const enrol = !project.isEnrolledIn(tutorial);
    if (enrol && !this.canEnrol(entry)) {
      return;
    }

    this.saving.set(true);
    this.tutorialService.switchTutorial(project, tutorial, enrol, (success) => {
      this.saving.set(false);
      if (success) {
        this.updateList(project);
        close?.();
        this.refreshWeek.next();
      }
    });
  }
}
