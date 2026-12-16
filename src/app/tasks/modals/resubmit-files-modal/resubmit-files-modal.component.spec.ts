import {describe, expect, it, vi} from 'vitest';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {of} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {ResubmitFilesModalComponent} from './resubmit-files-modal.component';
import {ResubmitFilesModalService} from './resubmit-files-modal.service';

const REQUIREMENTS = [
  {key: 'file0', name: 'Worksheet', type: 'document'},
  {key: 'file1', name: 'list.cpp', type: 'code'},
  {key: 'file2', name: 'Study Notes', type: 'image'},
];

function taskWith(requirements = REQUIREMENTS): Task {
  return {definition: {name: 'Pass Task 1', uploadRequirements: requirements}} as unknown as Task;
}

describe('ResubmitFilesModalComponent', () => {
  it('returns the ticked files in requirement order', () => {
    const dialogRef = {close: vi.fn()};
    const component = new ResubmitFilesModalComponent(
      {taskName: 'Pass Task 1', requirements: REQUIREMENTS},
      dialogRef as unknown as MatDialogRef<ResubmitFilesModalComponent, string[]>,
    );

    component.toggle('file2', true);
    component.toggle('file0', true);
    component.toggle('file1', true);
    component.toggle('file1', false);
    component.confirm();

    expect(dialogRef.close).toHaveBeenCalledWith(['file0', 'file2']);
  });

  it('returns nothing when cancelled', () => {
    const dialogRef = {close: vi.fn()};
    const component = new ResubmitFilesModalComponent(
      {taskName: 'Pass Task 1', requirements: REQUIREMENTS},
      dialogRef as unknown as MatDialogRef<ResubmitFilesModalComponent, string[]>,
    );

    component.cancel();

    expect(dialogRef.close).toHaveBeenCalledWith();
  });
});

describe('ResubmitFilesModalService', () => {
  it('skips the question for tasks with fewer than two files', async () => {
    const dialog = {open: vi.fn()};
    const service = new ResubmitFilesModalService(dialog as unknown as MatDialog);

    await expect(service.chooseFilesToFix(taskWith(REQUIREMENTS.slice(0, 1)))).resolves.toEqual([]);
    expect(dialog.open).not.toHaveBeenCalled();
  });

  it('asks which files need fixing and passes on the answer', async () => {
    const dialog = {open: vi.fn(() => ({afterClosed: () => of(['file1'])}))};
    const service = new ResubmitFilesModalService(dialog as unknown as MatDialog);

    await expect(service.chooseFilesToFix(taskWith())).resolves.toEqual(['file1']);
    expect(dialog.open).toHaveBeenCalledWith(
      ResubmitFilesModalComponent,
      expect.objectContaining({data: {taskName: 'Pass Task 1', requirements: REQUIREMENTS}}),
    );
  });
});
