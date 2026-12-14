import {HttpClient} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, Input, OnInit, inject, signal} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {BehaviorSubject, Observable, filter, map, of, switchMap} from 'rxjs';
import {Project} from 'src/app/api/models/doubtfire-model';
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

  readonly saving = signal(false);
  timetable$: Observable<{
    project: Project;
    loadWeek: (weekStart: string) => Observable<UnitTimetableTutorial[]>;
  }>;

  ngOnInit(): void {
    const project$ = this.project$ ?? of(this.route.parent?.snapshot.data.project as Project);
    this.timetable$ = project$.pipe(
      filter((project) => !!project?.unit),
      map((project) => ({
        project,
        loadWeek: (weekStart: string) => this.loadWeek(project, weekStart),
      })),
    );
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

  canEnrol(tutorial: UnitTimetableTutorial): boolean {
    return tutorial.capacity === -1 || tutorial.capacity > tutorial.numStudents;
  }

  changeEnrolment(project: Project, entry: UnitTimetableTutorial, close: () => void): void {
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
        close();
        this.refreshWeek.next();
      }
    });
  }
}
