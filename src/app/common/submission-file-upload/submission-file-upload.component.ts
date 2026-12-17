import JSZip from 'jszip';
import {HttpClient, HttpErrorResponse, HttpEventType} from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {Observable, Subscription, firstValueFrom} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {
  RequiredFileMarker,
  RequiredFiles,
  SubmissionWorkingFilesService,
} from 'src/app/api/services/submission-working-files.service';
import {
  getOrderedUploadFileIndex,
  isArchivePathHidden,
} from 'src/app/common/archive-viewer/archive-path.helpers';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {
  downloadArchiveBlob,
  isZipArchive,
} from 'src/app/common/file-downloader/submission-archive.helpers';
import {ACCEPTED_TYPES, FileUploadSpec} from 'src/app/common/file-uploader/file-uploader.component';
import {
  UPLOAD_BLOCKED_MESSAGE,
  buildUploadForm,
  interpretUploadResponse,
  sendUploadForm,
  showRequestDeniedDialog,
} from 'src/app/common/file-uploader/upload-request.helpers';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

type AcceptedTypeKey = keyof typeof ACCEPTED_TYPES;

export type SubmissionFileThumbnail = 'image' | 'pdf' | 'badge' | 'empty';

export interface SubmissionFileRow {
  key: string;
  name: string;
  typeLabel: string;
  icon: string;
  accept: string;
  extensions: readonly string[];
  /** The chosen file, while it's in the browser (saved files only have their details). */
  file: File | null;
  /** Name and size of the row's file, whether chosen here or saved on the server. */
  fileName: string | null;
  fileSize: number | null;
  previewUrl: string | null;
  invalid: boolean;
  /** True when the rejected file was over the size limit (otherwise it was the wrong type). */
  tooLarge: boolean;
  dragOver: boolean;
  /** True while the row still holds the file kept from the last submission. */
  fromLastSubmission: boolean;
  /** SHA-256 of the current file, or null if there is none or it couldn't be worked out. */
  sha256: string | null;
  /** True while the current file's fingerprint is being worked out. */
  checking: boolean;
  /** SHA-256 of the last submission's file for this requirement, if one was kept. */
  previousSha256: string | null;
  /** The last submission's file for this requirement, kept so Undo can put it back. */
  previousFile: File | null;
  /** True when the last submitted file can be put back (in the browser or on the server). */
  canRestore: boolean;
  /** Saved files only: upload progress as a percentage while the file is being saved. */
  uploadProgress: number | null;
  /** Saved files only: why the last save, removal or restore failed. */
  uploadError: string | null;
  /** Saved files only: the server's answer to whether the file differs from the last submission. */
  changedSinceSubmission: boolean | null;
  /** The tutor asked for this file to be replaced (Fix and Resubmit). */
  fixRequested: boolean;
}

interface UploadingInfo {
  progress: number;
  success: boolean | null;
  error: string | null;
  complete: boolean;
}

const INVALID_FILE_MESSAGE_MS = 5000;

/**
 * Lets a student choose one file per upload requirement, each in its own row and drop zone,
 * then sends all files together in one request (the same request the old file uploader makes).
 *
 * When `previousFilesUrl` is set (the submission archive exists), the rows start with the
 * files from the last submission. With `requireChangedFile` (Fix & Resubmit), the upload stays
 * blocked until at least one file differs from it.
 *
 * With `savedFilesTask`, each file is saved on the server as soon as it is chosen, the rows
 * start from the files saved so far, and the upload submits those saved files.
 */
@Component({
  selector: 'f-submission-file-upload',
  templateUrl: './submission-file-upload.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubmissionFileUploadComponent implements OnInit, OnChanges, OnDestroy {
  @Input() files: FileUploadSpec;
  /** Show only the file requirements, without loading or accepting submissions. */
  @Input() readOnly = false;
  @Input() url: string;
  @Input() payload?: unknown;
  /** Address of the last submission's files, if the archive is available. */
  @Input() previousFilesUrl?: string;
  /** Block the upload until at least one file differs from the last submission (Fix & Resubmit). */
  @Input() requireChangedFile = false;
  /** Per-file limit in bytes; larger files are rejected before upload. */
  @Input() maxFileSize?: number | null;
  /** Save each file on the server as it is chosen, for this task (see the class comment). */
  @Input() savedFilesTask?: Task;

  @Input() onBeforeUpload?: () => void;
  @Input() onSuccess?: (response) => void;
  @Input() onFailure?: (response) => void;
  @Input() onRequestDenied?: (supportId: string) => void;
  @Input() onComplete?: () => void;
  @Input() onClickFailureCancel?: () => void;

  @Output() readonly isReadyChange: EventEmitter<boolean> = new EventEmitter();
  @Output() readonly uploadReady: EventEmitter<() => void> = new EventEmitter();

  public rows: SubmissionFileRow[] = [];
  public isUploading = false;
  public uploadingInfo: UploadingInfo | null = null;
  public loadingPreviousFiles = false;
  public previousFilesFailed = false;
  /** The upload requirements changed since the last submission, so its files weren't used. */
  public requirementsChanged = false;

  /** True once kept files are in place and must have at least one change before upload. */
  private enforceChangedFile = false;
  private previousFilesLoadToken = 0;
  /** Saved files only: the last submission became available while the saved files loaded. */
  private fillSavedFilesWhenLoaded = false;
  private uploadRequestedAt: Date | null = null;
  private externalName = 'OnTrack';
  private externalNameSubscription?: Subscription;
  private readonly invalidTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();

  constructor(
    private readonly httpClient: HttpClient,
    private readonly constants: DoubtfireConstants,
    private readonly dialog: MatDialog,
    private readonly fileDownloader: FileDownloaderService,
    private readonly workingFiles: SubmissionWorkingFilesService,
  ) {}

  ngOnInit(): void {
    this.createRows(this.files);
    if (this.readOnly) {
      return;
    }

    this.uploadReady.emit(this.startUpload.bind(this));
    this.emitReadyState();

    if (this.savedFilesTask) {
      void this.loadSavedFiles(this.savedFilesTask);
    } else if (this.previousFilesUrl) {
      void this.loadPreviousFiles(this.previousFilesUrl);
    }

    this.externalNameSubscription = this.constants.ExternalName.subscribe((name) => {
      this.externalName = name;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['files'] && !changes['files'].firstChange) {
      this.createRows(changes['files'].currentValue);
      if (!this.readOnly) {
        this.emitReadyState();
      }
    }

    // Submission details may arrive after the modal opens.
    const previousFiles = changes['previousFilesUrl'];
    if (!this.readOnly && previousFiles && !previousFiles.firstChange && this.previousFilesUrl) {
      if (this.savedFilesTask) {
        // Saved files never download the old archive: the server fills them from it instead.
        this.fillSavedFilesWhenLoaded = true;
        if (!this.loadingPreviousFiles) {
          void this.loadSavedFiles(this.savedFilesTask);
        }
      } else {
        void this.loadPreviousFiles(this.previousFilesUrl);
      }
    }
  }

  ngOnDestroy(): void {
    this.previousFilesLoadToken++;
    this.externalNameSubscription?.unsubscribe();
    this.invalidTimers.forEach((timer) => clearTimeout(timer));
    this.invalidTimers.clear();
    this.rows.forEach((row) => this.revokePreview(row));
  }

  public get selectedCount(): number {
    return this.rows.filter((row) => this.hasFile(row)).length;
  }

  public get isReady(): boolean {
    return (
      !this.readOnly &&
      this.rows.length > 0 &&
      this.rows.every((row) => this.hasFile(row)) &&
      !this.loadingPreviousFiles &&
      !this.isCheckingFiles &&
      (!this.enforceChangedFile || this.hasChangedFile) &&
      this.unreplacedFilesToFix.length === 0
    );
  }

  public hasFile(row: SubmissionFileRow): boolean {
    return row.fileName !== null;
  }

  /** Names of the files the tutor asked to be replaced that haven't been replaced yet. */
  public get unreplacedFilesToFix(): string[] {
    return this.rows
      .filter((row) => row.fixRequested && !(this.hasFile(row) && this.isChanged(row)))
      .map((row) => row.name);
  }

  /** Why Upload is blocked by the tutor's request, or null when it isn't. */
  public get filesToFixMessage(): string | null {
    const names = this.unreplacedFilesToFix;
    if (names.length === 0 || this.loadingPreviousFiles) {
      return null;
    }
    const list =
      names.length === 1
        ? names[0]
        : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
    return `Replace ${list} before resubmitting based on your tutor's feedback.`;
  }

  /** True while a newly chosen file is still being checked or saved. */
  public get isCheckingFiles(): boolean {
    return this.rows.some((row) => row.checking || row.uploadProgress !== null);
  }

  /** True when at least one file differs from the last submission. */
  public get hasChangedFile(): boolean {
    return this.rows.some((row) => this.hasFile(row) && this.isChanged(row));
  }

  /** Every row is filled, but nothing differs from the last submission yet. */
  public get showUnchangedMessage(): boolean {
    return (
      this.enforceChangedFile &&
      this.rows.every((row) => this.hasFile(row)) &&
      !this.isCheckingFiles &&
      !this.hasChangedFile &&
      this.filesToFixMessage === null
    );
  }

  public onDragOver(event: DragEvent, row: SubmissionFileRow): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.isUploading) {
      row.dragOver = true;
    }
  }

  public onDragLeave(event: DragEvent, row: SubmissionFileRow): void {
    event.preventDefault();
    event.stopPropagation();

    // Moving over the row's own children also fires dragleave; only clear when leaving the row.
    const rowElement = event.currentTarget as Node | null;
    if (rowElement && event.relatedTarget && rowElement.contains(event.relatedTarget as Node)) {
      return;
    }
    row.dragOver = false;
  }

  public onFileDropped(event: DragEvent, row: SubmissionFileRow): void {
    event.preventDefault();
    event.stopPropagation();
    row.dragOver = false;

    const file = event.dataTransfer?.files?.[0];
    if (file && !this.isUploading) {
      this.setFile(row, file);
    }
  }

  public onFileSelected(event: Event, row: SubmissionFileRow): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.setFile(row, file);
    }
    input.value = '';
  }

  public get maxFileSizeMb(): number | null {
    return this.maxFileSize ? Math.floor(this.maxFileSize / 1_000_000) : null;
  }

  public setFile(row: SubmissionFileRow, file: File): void {
    if (!this.isAcceptedFile(row, file)) {
      this.showInvalidFile(row, false);
      return;
    }

    if (this.maxFileSize && file.size > this.maxFileSize) {
      this.showInvalidFile(row, true);
      return;
    }

    this.clearInvalidFile(row);
    if (this.savedFilesTask) {
      this.saveFile(this.savedFilesTask, row, file);
      return;
    }

    this.applyFile(row, file);
    row.fromLastSubmission = false;
    row.sha256 = null;
    row.checking = true;
    this.emitReadyState();

    void this.fingerprint(file).then((hash) => {
      // Ignore the result if the student has already swapped or removed this file.
      if (row.file === file) {
        row.sha256 = hash;
        row.checking = false;
        this.emitReadyState();
      }
    });
  }

  public removeFile(row: SubmissionFileRow): void {
    if (this.savedFilesTask) {
      this.runOnServer(row, this.workingFiles.remove(this.savedFilesTask, row.key));
      return;
    }

    this.clearRow(row);
    this.emitReadyState();
  }

  /** The student chose a file that is identical to the one in their last submission. */
  public isSameAsLastSubmission(row: SubmissionFileRow): boolean {
    if (!this.hasFile(row) || row.fromLastSubmission || row.checking) {
      return false;
    }
    if (row.changedSinceSubmission !== null) {
      return !row.changedSinceSubmission;
    }
    return row.previousSha256 !== null && row.sha256 === row.previousSha256;
  }

  /** Undo is offered when a row's kept file was removed or replaced. */
  public canUndo(row: SubmissionFileRow): boolean {
    return row.canRestore && !row.fromLastSubmission;
  }

  /** Put the last submission's file back in the row. */
  public undoRow(row: SubmissionFileRow): void {
    if (this.savedFilesTask) {
      this.runOnServer(row, this.workingFiles.restore(this.savedFilesTask, row.key));
      return;
    }

    if (!row.previousFile) {
      return;
    }

    this.clearInvalidFile(row);
    this.applyFile(row, row.previousFile);
    row.fromLastSubmission = true;
    row.sha256 = row.previousSha256;
    row.checking = false;
    this.emitReadyState();
  }

  public clearAll(): void {
    if (this.savedFilesTask) {
      this.workingFiles.clear(this.savedFilesTask).subscribe({
        next: (response) => this.applyMarkers(response.required_files),
        error: (error: unknown) => {
          this.rows.forEach((row) => (row.uploadError = this.serverError(error)));
        },
      });
      return;
    }

    this.rows.forEach((row) => this.clearRow(row));
    this.emitReadyState();
  }

  public onPreviewError(row: SubmissionFileRow): void {
    // Some image types (e.g. TIFF) can't be shown by the browser, so fall back to the badge.
    this.revokePreview(row);
  }

  public thumbnailFor(row: SubmissionFileRow): SubmissionFileThumbnail {
    if (!this.hasFile(row)) {
      return 'empty';
    }
    if (row.previewUrl) {
      return 'image';
    }
    if (this.extensionOf(row.fileName) === 'pdf') {
      return 'pdf';
    }
    return 'badge';
  }

  public extensionLabel(fileName: string): string {
    return this.extensionOf(fileName) || 'file';
  }

  public dropHint(row: SubmissionFileRow): string {
    const article = /^[aeiou]/i.test(row.typeLabel) ? 'an' : 'a';
    return `Drop ${article} ${row.typeLabel} file here or click to choose`;
  }

  public acceptedList(row: SubmissionFileRow): string {
    return row.extensions.map((ext) => `.${ext}`).join(', ');
  }

  public formatSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  public startUpload(): void {
    if (!this.isReady || this.isUploading) {
      return;
    }

    this.onBeforeUpload?.();
    this.uploadRequestedAt = new Date();
    this.uploadingInfo = {progress: 5, success: null, error: null, complete: false};
    this.isUploading = true;

    // Saved files are already on the server, so only the submission details are sent.
    const files: Record<string, File> = {};
    if (!this.savedFilesTask) {
      for (const row of this.rows) {
        if (row.file) {
          files[row.key] = row.file;
        }
      }
    }
    const url = this.savedFilesTask ? this.workingFiles.submitUrl(this.savedFilesTask) : this.url;

    sendUploadForm(this.httpClient, 'POST', url, buildUploadForm(files, this.payload), {
      onProgress: (progress) => {
        this.uploadingInfo.progress = progress;
      },
      onResponse: (status, body) => this.handleUploadResponse(status, body),
    });
  }

  public retryUpload(): void {
    this.isUploading = false;
    this.uploadingInfo = null;
    this.startUpload();
  }

  public cancelAfterFailure(): void {
    if (this.onClickFailureCancel) {
      this.onClickFailureCancel();
      return;
    }

    this.isUploading = false;
    this.uploadingInfo = null;
  }

  private createRows(files: FileUploadSpec | undefined): void {
    this.rows.forEach((row) => this.revokePreview(row));

    this.rows = Object.entries(files ?? {}).map(([key, requirement]) => {
      const typeKey = (
        requirement.type === 'archive' ? 'zip' : requirement.type
      ) as AcceptedTypeKey;
      const typeData = ACCEPTED_TYPES[typeKey];
      if (!typeData) {
        throw new Error(`Invalid type provided to Submission File Upload ${requirement.type}`);
      }

      return {
        key,
        name: requirement.name,
        typeLabel: typeData.name,
        icon: typeData.icon,
        accept: `.${typeData.extensions.join(',.')}`,
        extensions: typeData.extensions,
        file: null,
        previewUrl: null,
        invalid: false,
        tooLarge: false,
        dragOver: false,
        fromLastSubmission: false,
        sha256: null,
        checking: false,
        previousSha256: null,
        previousFile: null,
        canRestore: false,
        uploadProgress: null,
        uploadError: null,
        fileName: null,
        fileSize: null,
        changedSinceSubmission: null,
        fixRequested: false,
      };
    });
  }

  /**
   * Fill the rows from the markers for the files saved on the server; the files themselves
   * aren't downloaded. Tasks submitted before files were saved on upload start with none,
   * so the server fills them once from the last submission.
   */
  private async loadSavedFiles(task: Task): Promise<void> {
    this.loadingPreviousFiles = true;
    this.previousFilesFailed = false;
    this.emitReadyState();

    try {
      let markers = await firstValueFrom(this.workingFiles.requiredFiles(task));
      // The last submission's address may arrive while this is loading; check it once more
      // after each step so an older task still gets filled from its last submission.
      do {
        this.fillSavedFilesWhenLoaded = false;
        if (markers.every((marker) => !marker.uploaded) && this.previousFilesUrl) {
          markers = (await firstValueFrom(this.workingFiles.fillFromLastSubmission(task)))
            .required_files;
        }
      } while (this.fillSavedFilesWhenLoaded);

      this.applyMarkers(markers);
      this.enforceChangedFile = this.requireChangedFile && this.rows.some((row) => row.canRestore);
    } catch {
      this.previousFilesFailed = true;
    } finally {
      this.loadingPreviousFiles = false;
      this.emitReadyState();
    }
  }

  /**
   * Bring the rows in line with the server's markers. A file the student has just uploaded
   * keeps its local copy for the preview; other rows keep theirs while the file is unchanged.
   */
  private applyMarkers(
    markers: RequiredFileMarker[],
    justUploaded?: {row: SubmissionFileRow; file: File},
  ): void {
    for (const row of this.rows) {
      const marker = markers.find((candidate) => candidate.key === row.key);
      // Leave rows that are still uploading; their own response will update them.
      if (!marker || row.uploadProgress !== null) {
        continue;
      }

      row.canRestore = marker.can_restore;
      row.fixRequested = marker.fix_requested;
      if (!marker.uploaded) {
        this.clearRow(row);
        continue;
      }

      const sameFile = row.fileName === marker.filename && row.fileSize === marker.byte_size;
      if (row === justUploaded?.row) {
        this.applyFile(row, justUploaded.file);
        row.fromLastSubmission = false;
      } else if (!sameFile) {
        this.revokePreview(row);
        row.file = null;
        row.fromLastSubmission = !marker.changed_since_submission;
      }
      row.fileName = marker.filename;
      row.fileSize = marker.byte_size;
      row.changedSinceSubmission = marker.changed_since_submission;
      row.checking = false;
    }
    this.emitReadyState();
  }

  /** Save a chosen file on the server straight away, showing its progress on the row. */
  private saveFile(task: Task, row: SubmissionFileRow, file: File): void {
    row.uploadError = null;
    row.uploadProgress = 0;
    this.emitReadyState();

    this.workingFiles.upload(task, row.key, file).subscribe({
      next: (event) => {
        if (event.type === HttpEventType.UploadProgress && event.total) {
          row.uploadProgress = Math.floor((event.loaded / event.total) * 100);
        } else if (event.type === HttpEventType.Response && event.body) {
          row.uploadProgress = null;
          this.applyMarkers(event.body.required_files, {row, file});
        }
      },
      error: (error: unknown) => {
        // The server keeps the previous file when an upload fails, so the row stays as it was.
        row.uploadProgress = null;
        row.uploadError = this.serverError(error);
        this.emitReadyState();
      },
    });
  }

  /** Run a change to one row's saved file, then update every row from the answer. */
  private runOnServer(row: SubmissionFileRow, request: Observable<RequiredFiles>): void {
    row.uploadError = null;
    request.subscribe({
      next: (response) => this.applyMarkers(response.required_files),
      error: (error: unknown) => {
        row.uploadError = this.serverError(error);
      },
    });
  }

  /** True when the row's file differs from the last submission. */
  private isChanged(row: SubmissionFileRow): boolean {
    return row.changedSinceSubmission ?? row.sha256 !== row.previousSha256;
  }

  private serverError(error: unknown): string {
    const body = error instanceof HttpErrorResponse ? error.error : error;
    if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string') {
      return body.error;
    }
    return 'Something went wrong saving this file. Please try again.';
  }

  private applyFile(row: SubmissionFileRow, file: File): void {
    this.revokePreview(row);
    row.file = file;
    row.fileName = file.name;
    row.fileSize = file.size;
    row.previewUrl = this.isImageFile(file) ? URL.createObjectURL(file) : null;
  }

  private clearRow(row: SubmissionFileRow): void {
    this.revokePreview(row);
    row.file = null;
    row.fileName = null;
    row.fileSize = null;
    row.changedSinceSubmission = null;
    row.sha256 = null;
    row.checking = false;
    row.fromLastSubmission = false;
  }

  /**
   * Fill the rows with the files from the last submission. The API sends a placeholder PDF
   * when there is no stored submission, so anything that isn't a zip means "no previous files".
   */
  private async loadPreviousFiles(url: string): Promise<void> {
    const token = ++this.previousFilesLoadToken;
    this.loadingPreviousFiles = true;
    this.previousFilesFailed = false;
    this.requirementsChanged = false;
    this.emitReadyState();

    try {
      const archive = await this.downloadArchive(url);
      if (token !== this.previousFilesLoadToken || !(await isZipArchive(archive))) {
        return;
      }

      const zip = await JSZip.loadAsync(await archive.arrayBuffer());
      const entries = Object.values(zip.files).filter(
        (entry) =>
          !entry.dir &&
          !isArchivePathHidden(entry.name) &&
          getOrderedUploadFileIndex(entry.name) !== null,
      );

      const kept = await this.matchPreviousFiles(entries);
      if (token !== this.previousFilesLoadToken) {
        return;
      }

      // Files are matched to requirements by position. If the requirements have changed since
      // the last submission (a different number of them, or a file no longer fits its row's
      // type because the requirements shifted), files could land in the wrong rows: start empty.
      if (kept === null) {
        this.requirementsChanged = true;
        return;
      }

      for (const {row, file, hash} of kept) {
        // Remember the submitted file even if the student has already picked a new one while
        // this was loading, so an identical pick still counts as unchanged and Undo works.
        row.previousSha256 = hash;
        row.previousFile = file;
        row.canRestore = true;
        if (!row.file) {
          this.applyFile(row, file);
          row.fromLastSubmission = true;
          row.sha256 = hash;
        }
      }

      // Only insist on a changed file (Fix & Resubmit) when kept files could be fingerprinted.
      this.enforceChangedFile =
        this.requireChangedFile && this.rows.some((row) => row.previousSha256 !== null);
    } catch {
      if (token === this.previousFilesLoadToken) {
        this.previousFilesFailed = true;
      }
    } finally {
      if (token === this.previousFilesLoadToken) {
        this.loadingPreviousFiles = false;
        this.emitReadyState();
      }
    }
  }

  /**
   * Pair each file from the last submission with its row, or return null if the files no
   * longer fit the current requirements: a different number of them, or any file whose
   * type doesn't match its row.
   */
  private async matchPreviousFiles(
    entries: JSZip.JSZipObject[],
  ): Promise<{row: SubmissionFileRow; file: File; hash: string | null}[] | null> {
    if (entries.length !== this.rows.length) {
      return null;
    }

    const kept: {row: SubmissionFileRow; file: File; hash: string | null}[] = [];
    for (const entry of entries) {
      const row = this.rows[getOrderedUploadFileIndex(entry.name) ?? -1];
      if (!row) {
        return null;
      }

      const fileName = this.restoreArchiveName(row, entry.name.split('/').pop() ?? entry.name);
      const file = new File([await entry.async('blob')], fileName);
      if (!this.isAcceptedFile(row, file)) {
        return null;
      }

      kept.push({row, file, hash: await this.fingerprint(file)});
    }
    return kept;
  }

  /**
   * The API stores `.tar.gz` uploads with only a `.gz` extension, so give them back their
   * `.tar.gz` name for archive requirements; otherwise they wouldn't pass the type check.
   */
  private restoreArchiveName(row: SubmissionFileRow, fileName: string): string {
    const lowerName = fileName.toLowerCase();
    if (
      row.extensions.includes('tar.gz') &&
      lowerName.endsWith('.gz') &&
      !lowerName.endsWith('.tar.gz')
    ) {
      return fileName.replace(/\.gz$/i, '.tar.gz');
    }
    return fileName;
  }

  private downloadArchive(url: string): Promise<Blob> {
    return downloadArchiveBlob(this.fileDownloader, url);
  }

  /** SHA-256 of a file as hex, or null where the browser can't work it out (insecure page). */
  private async fingerprint(file: Blob): Promise<string | null> {
    if (!globalThis.crypto?.subtle) {
      return null;
    }

    try {
      const digest = await globalThis.crypto.subtle.digest('SHA-256', await file.arrayBuffer());
      return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join(
        '',
      );
    } catch {
      return null;
    }
  }

  private isAcceptedFile(row: SubmissionFileRow, file: File): boolean {
    const name = file.name.toLowerCase();
    return row.extensions.some((ext) => name.endsWith(`.${ext.toLowerCase()}`));
  }

  private isImageFile(file: File): boolean {
    const imageExtensions: readonly string[] = ACCEPTED_TYPES.image.extensions;
    return imageExtensions.includes(this.extensionOf(file.name));
  }

  private extensionOf(fileName: string): string {
    const dot = fileName.lastIndexOf('.');
    return dot >= 0 ? fileName.slice(dot + 1).toLowerCase() : '';
  }

  private showInvalidFile(row: SubmissionFileRow, tooLarge: boolean): void {
    this.clearInvalidFile(row);
    row.invalid = true;
    row.tooLarge = tooLarge;
    this.invalidTimers.set(
      row.key,
      setTimeout(() => {
        row.invalid = false;
        row.tooLarge = false;
        this.invalidTimers.delete(row.key);
      }, INVALID_FILE_MESSAGE_MS),
    );
  }

  private clearInvalidFile(row: SubmissionFileRow): void {
    const timer = this.invalidTimers.get(row.key);
    if (timer) {
      clearTimeout(timer);
      this.invalidTimers.delete(row.key);
    }
    row.invalid = false;
    row.tooLarge = false;
  }

  private revokePreview(row: SubmissionFileRow): void {
    if (row.previewUrl) {
      URL.revokeObjectURL(row.previewUrl);
      row.previewUrl = null;
    }
  }

  private emitReadyState(): void {
    this.isReadyChange.emit(this.isReady);
  }

  private handleUploadResponse(status: number, responseBody: unknown): void {
    setTimeout(() => {
      const outcome = interpretUploadResponse(status, responseBody, this.externalName);
      this.uploadingInfo.complete = true;
      this.uploadingInfo.success = outcome.kind === 'success';

      if (outcome.kind === 'success') {
        this.onSuccess?.(outcome.response);
        setTimeout(() => this.onComplete?.(), 2500);
        return;
      }

      if (outcome.kind === 'failure') {
        this.onFailure?.(outcome.response);
        this.uploadingInfo.error = outcome.error;
        return;
      }

      this.uploadingInfo.error = UPLOAD_BLOCKED_MESSAGE;
      if (this.onRequestDenied) {
        this.onRequestDenied(outcome.supportId);
      } else {
        showRequestDeniedDialog(this.dialog, outcome.supportId, this.uploadRequestedAt);
      }
    }, 2000);
  }
}
