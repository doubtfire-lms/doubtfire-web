import {ChangeDetectionStrategy, Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {UploadRequirement} from 'src/app/api/models/task-definition';

export interface ResubmitFilesModalData {
  taskName: string;
  requirements: UploadRequirement[];
}

/**
 * Asked when a tutor marks a task Fix and Resubmit: which files must the student replace?
 * Closes with the ticked upload requirement keys (empty for "any changed file"), or with
 * nothing when the tutor cancels.
 */
@Component({
  selector: 'f-resubmit-files-modal',
  templateUrl: './resubmit-files-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ResubmitFilesModalComponent {
  public readonly selected: Set<string> = new Set();

  constructor(
    @Inject(MAT_DIALOG_DATA) public readonly data: ResubmitFilesModalData,
    private readonly dialogRef: MatDialogRef<ResubmitFilesModalComponent, string[]>,
  ) {}

  public toggle(key: string, checked: boolean): void {
    if (checked) {
      this.selected.add(key);
    } else {
      this.selected.delete(key);
    }
  }

  public confirm(): void {
    // Keep the requirement order, whatever order the boxes were ticked in.
    this.dialogRef.close(
      this.data.requirements.map((req) => req.key).filter((key) => this.selected.has(key)),
    );
  }

  public cancel(): void {
    this.dialogRef.close();
  }
}
