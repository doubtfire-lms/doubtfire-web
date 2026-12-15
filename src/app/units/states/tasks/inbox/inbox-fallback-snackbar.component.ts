import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {
  MAT_SNACK_BAR_DATA,
  MatSnackBarAction,
  MatSnackBarActions,
  MatSnackBarLabel,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import {Router} from '@angular/router';
import {SelectedTaskService} from 'src/app/projects/states/dashboard/selected-task.service';

interface InboxFallbackData {
  unitId: number;
  taskKey: {studentId: string | number; taskDefAbbr: string};
}

@Component({
  selector: 'f-inbox-fallback-snackbar',
  templateUrl: './inbox-fallback-snackbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatButton, MatSnackBarLabel, MatSnackBarActions, MatSnackBarAction],
})
export class InboxFallbackSnackbarComponent {
  protected readonly snackBarRef = inject(MatSnackBarRef);
  private readonly data = inject<InboxFallbackData>(MAT_SNACK_BAR_DATA);
  private readonly router = inject(Router);
  private readonly selectedTaskService = inject(SelectedTaskService);

  protected returnToInbox(): void {
    const taskKey = this.selectedTaskService.selectedTask?.taskKey() ?? this.data.taskKey;
    this.selectedTaskService.prepareInboxReturn(this.data.unitId, taskKey);
    void this.router.navigate(['/units', this.data.unitId, 'tasks', 'inbox'], {
      queryParams: {
        students: 'all',
        studentId: taskKey.studentId,
        taskDefAbbr: taskKey.taskDefAbbr,
      },
    });
    this.snackBarRef.dismissWithAction();
  }
}
