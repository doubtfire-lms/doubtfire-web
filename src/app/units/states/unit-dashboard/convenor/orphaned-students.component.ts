import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {Project, TutorialStream} from 'src/app/api/models/doubtfire-model';

@Component({
  selector: 'f-orphaned-students',
  imports: [MatButtonModule, MatCardModule, MatDialogModule],
  templateUrl: './orphaned-students.component.html',
  host: {class: 'block'},
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrphanedStudentsComponent {
  readonly streams = input.required<readonly TutorialStream[]>();
  readonly students = input.required<Project[] | 'Unavailable' | null>();

  protected readonly dialog = inject(MatDialog);
  protected readonly orphanedByStream = computed(() => {
    const students = this.students();
    const feedbackStreams = this.streams().filter((stream) => stream.category === 'feedback');
    if (!Array.isArray(students) || !feedbackStreams.length) {
      return [];
    }

    const enrolled = students
      .filter((project) => project.enrolled)
      .sort((a, b) => a.student.name.localeCompare(b.student.name));

    return feedbackStreams
      .map((stream) => ({
        stream,
        students: enrolled.filter(
          (project) =>
            !project.tutorials.some(
              // A tutorial without a stream covers every stream in the unit.
              (tutorial) =>
                (!tutorial.tutorialStream || tutorial.tutorialStream.id === stream.id) &&
                tutorial.tutor?.id,
            ),
        ),
      }))
      .filter((row) => row.students.length > 0);
  });
}
