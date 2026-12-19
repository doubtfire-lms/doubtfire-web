import {Injectable} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {firstValueFrom} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {
  ResubmitFilesModalComponent,
  ResubmitFilesModalData,
} from './resubmit-files-modal.component';

@Injectable({providedIn: 'root'})
export class ResubmitFilesModalService {
  constructor(private readonly dialog: MatDialog) {}

  /**
   * Ask which of the task's files need fixing. Tasks with fewer than two files skip the
   * question and accept any changed file. Resolves to undefined when the tutor cancels.
   */
  public chooseFilesToFix(task: Task): Promise<string[] | undefined> {
    const requirements = task.definition.uploadRequirements ?? [];
    if (requirements.length < 2) {
      return Promise.resolve([]);
    }

    const dialogRef = this.dialog.open<
      ResubmitFilesModalComponent,
      ResubmitFilesModalData,
      string[]
    >(ResubmitFilesModalComponent, {
      data: {taskName: task.definition.name, requirements},
      width: '100%',
      maxWidth: '480px',
    });
    return firstValueFrom(dialogRef.afterClosed());
  }
}
