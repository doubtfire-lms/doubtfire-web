import {ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges} from '@angular/core';
import {Task} from 'src/app/api/models/task';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {
  downloadArchiveBlob,
  isZipArchive,
} from 'src/app/common/file-downloader/submission-archive.helpers';

/**
 * Shows the files of a task's latest submission, one tab per file.
 *
 * Downloads the submission zip and hands it to the archive viewer, which
 * renders PDFs, images and code files.
 */
@Component({
  selector: 'f-task-file-viewer',
  templateUrl: './task-file-viewer.component.html',
  host: {'class': 'block size-full'},
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskFileViewerComponent implements OnChanges {
  @Input() task: Task;

  public archiveBlob: Blob | null = null;
  public isLoading = false;
  public hasNoFiles = false;
  public errorMessage: string | null = null;
  public uploadRequirementNames: string[] = [];
  public uploadRequirementTypes: string[] = [];

  // Identifies the latest request, so a slow download for a previous task is ignored.
  private loadToken = 0;

  constructor(private readonly fileDownloader: FileDownloaderService) {}

  public ngOnChanges(changes: SimpleChanges): void {
    if (changes['task']) {
      void this.loadSubmissionFiles();
    }
  }

  private async loadSubmissionFiles(): Promise<void> {
    const token = ++this.loadToken;
    const task = this.task;

    this.archiveBlob = null;
    this.hasNoFiles = false;
    this.errorMessage = null;
    this.uploadRequirementNames =
      task?.definition?.uploadRequirements?.map((requirement) => requirement?.name?.trim() ?? '') ??
      [];
    this.uploadRequirementTypes =
      task?.definition?.uploadRequirements?.map((requirement) => requirement?.type ?? '') ?? [];

    if (!task) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;

    try {
      const blob = await downloadArchiveBlob(this.fileDownloader, task.submittedFilesUrl());
      const isZip = await isZipArchive(blob);
      if (token !== this.loadToken) {
        return;
      }

      // The API returns a placeholder PDF when the task has no stored submission zip.
      if (isZip) {
        this.archiveBlob = blob;
      } else {
        this.hasNoFiles = true;
      }
    } catch {
      if (token === this.loadToken) {
        this.errorMessage = 'Unable to load the submitted files.';
      }
    } finally {
      if (token === this.loadToken) {
        this.isLoading = false;
      }
    }
  }
}
