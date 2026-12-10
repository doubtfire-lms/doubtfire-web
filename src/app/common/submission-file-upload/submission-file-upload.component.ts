import JSZip from 'jszip';
import {HttpClient} from '@angular/common/http';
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
import {Subscription} from 'rxjs';
import {
  getOrderedUploadFileIndex,
  isArchivePathHidden,
} from 'src/app/common/archive-viewer/archive-path.helpers';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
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
  file: File | null;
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
 * When `previousFilesUrl` is set (the task has been submitted before), the rows start with the
 * files from the last submission. With `requireChangedFile` (Fix & Resubmit), the upload stays
 * blocked until at least one file differs from it.
 */
@Component({
  selector: 'f-submission-file-upload',
  templateUrl: './submission-file-upload.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubmissionFileUploadComponent implements OnInit, OnChanges, OnDestroy {
  @Input() files: FileUploadSpec;
  @Input() url: string;
  @Input() payload?: unknown;
  /** Address of the last submission's files; set when the task has been submitted before. */
  @Input() previousFilesUrl?: string;
  /** Block the upload until at least one file differs from the last submission (Fix & Resubmit). */
  @Input() requireChangedFile = false;
  /** Per-file limit in bytes; larger files are rejected before upload. */
  @Input() maxFileSize?: number | null;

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
  private uploadRequestedAt: Date | null = null;
  private externalName = 'OnTrack';
  private externalNameSubscription?: Subscription;
  private readonly invalidTimers: Map<string, ReturnType<typeof setTimeout>> = new Map();

  constructor(
    private readonly httpClient: HttpClient,
    private readonly constants: DoubtfireConstants,
    private readonly dialog: MatDialog,
    private readonly fileDownloader: FileDownloaderService,
  ) {}

  ngOnInit(): void {
    this.createRows(this.files);
    this.uploadReady.emit(this.startUpload.bind(this));
    this.emitReadyState();

    if (this.previousFilesUrl) {
      void this.loadPreviousFiles(this.previousFilesUrl);
    }

    this.externalNameSubscription = this.constants.ExternalName.subscribe((name) => {
      this.externalName = name;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['files'] && !changes['files'].firstChange) {
      this.createRows(changes['files'].currentValue);
      this.emitReadyState();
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
    return this.rows.filter((row) => row.file).length;
  }

  public get isReady(): boolean {
    return (
      this.rows.length > 0 &&
      this.rows.every((row) => row.file) &&
      !this.loadingPreviousFiles &&
      !this.isCheckingFiles &&
      (!this.enforceChangedFile || this.hasChangedFile)
    );
  }

  /** True while a newly chosen file's fingerprint is still being worked out. */
  public get isCheckingFiles(): boolean {
    return this.rows.some((row) => row.checking);
  }

  /** True when at least one file differs from the last submission. */
  public get hasChangedFile(): boolean {
    return this.rows.some((row) => row.file && row.sha256 !== row.previousSha256);
  }

  /** Every row is filled, but nothing differs from the last submission yet. */
  public get showUnchangedMessage(): boolean {
    return (
      this.enforceChangedFile &&
      this.rows.every((row) => row.file) &&
      !this.isCheckingFiles &&
      !this.hasChangedFile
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
    this.clearRow(row);
    this.emitReadyState();
  }

  /** The student chose a file that is identical to the one in their last submission. */
  public isSameAsLastSubmission(row: SubmissionFileRow): boolean {
    return (
      row.file !== null &&
      !row.fromLastSubmission &&
      !row.checking &&
      row.previousSha256 !== null &&
      row.sha256 === row.previousSha256
    );
  }

  /** Undo is offered when a row's kept file was removed or replaced. */
  public canUndo(row: SubmissionFileRow): boolean {
    return row.previousFile !== null && !row.fromLastSubmission;
  }

  /** Put the last submission's file back in the row. */
  public undoRow(row: SubmissionFileRow): void {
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
    this.rows.forEach((row) => this.clearRow(row));
    this.emitReadyState();
  }

  public onPreviewError(row: SubmissionFileRow): void {
    // Some image types (e.g. TIFF) can't be shown by the browser, so fall back to the badge.
    this.revokePreview(row);
  }

  public thumbnailFor(row: SubmissionFileRow): SubmissionFileThumbnail {
    if (!row.file) {
      return 'empty';
    }
    if (row.previewUrl) {
      return 'image';
    }
    if (this.extensionOf(row.file.name) === 'pdf') {
      return 'pdf';
    }
    return 'badge';
  }

  public extensionLabel(file: File): string {
    return this.extensionOf(file.name) || 'file';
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

    const files: Record<string, File> = {};
    for (const row of this.rows) {
      if (row.file) {
        files[row.key] = row.file;
      }
    }

    sendUploadForm(this.httpClient, 'POST', this.url, buildUploadForm(files, this.payload), {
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
      };
    });
  }

  private applyFile(row: SubmissionFileRow, file: File): void {
    this.revokePreview(row);
    row.file = file;
    row.previewUrl = this.isImageFile(file) ? URL.createObjectURL(file) : null;
  }

  private clearRow(row: SubmissionFileRow): void {
    this.revokePreview(row);
    row.file = null;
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
      if (token !== this.previousFilesLoadToken || !(await this.isZipArchive(archive))) {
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
    return new Promise((resolve, reject) => {
      this.fileDownloader.downloadBlob(
        url,
        (resourceUrl: string) => {
          // Read the assembled blob url rather than the response body, as large
          // files arrive in parts and the body only holds the last part.
          fetch(resourceUrl)
            .then((response) => response.blob())
            .then(resolve, reject)
            .finally(() => URL.revokeObjectURL(resourceUrl));
        },
        (error) => reject(error),
      );
    });
  }

  private async isZipArchive(blob: Blob): Promise<boolean> {
    const signature = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
    return signature.length === 2 && signature[0] === 0x50 && signature[1] === 0x4b;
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
