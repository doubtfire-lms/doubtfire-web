import {HttpClient} from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {Observable} from 'rxjs';
import {UploadEvent} from 'src/app/common/services/resumable-upload.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {
  UPLOAD_BLOCKED_MESSAGE,
  buildUploadForm,
  interpretUploadResponse,
  sendUploadForm,
  showRequestDeniedDialog,
} from './upload-request.helpers';

export interface FileData {
  name: string;
  type: string;
}

export type FileUploadSpec = FileData[] | Record<string, FileData>;

interface UploadDisplay {
  name: string;
  icon: string;
  type: string;
  error: boolean;
  tooLarge: boolean;
}
interface UploadZone {
  name: string;
  model: File[];
  accept: string;
  accepts: string[];
  rejects: string[];
  display: UploadDisplay;
}

interface UploadingInfo {
  progress: number;
  success: boolean;
  error: string;
  complete: boolean;
}

export const ACCEPTED_TYPES = {
  document: {
    extensions: ['pdf', 'ps', 'docx'],
    // icon: 'picture_as_pdf',
    icon: 'article_outlined',
    name: 'PDF',
  },
  csv: {
    extensions: ['csv', 'xls', 'xlsx'],
    icon: 'insert_chart_outlined',
    name: 'CSV',
  },
  code: {
    // prettier-ignore
    extensions: [
      'pas', 'cpp', 'c', 'cs', 'csv', 'h', 'hpp', 'java', 'py', 'js', 'html', 'coffee', 'rb', 'css',
      'scss', 'yaml', 'yml', 'xml', 'json', 'ts', 'r', 'rmd', 'rnw', 'rhtml', 'rpres', 'tex',
      'vb', 'sql', 'txt', 'md', 'jack', 'hack', 'asm', 'hdl', 'tst', 'out', 'cmp', 'vm', 'sh', 'bat',
      'dat', 'ipynb', 'pml', 'vue'
    ],
    // icon: 'code',
    // icon: 'code',
    icon: 'integration_instructions_outlined',
    name: 'code',
  },
  image: {
    extensions: ['png', 'bmp', 'tiff', 'tif', 'jpeg', 'jpg', 'gif'],
    // icon: 'image',
    icon: 'image_outlined',
    name: 'image',
  },
  zip: {
    extensions: ['zip', 'tar.gz', 'tgz', 'tar'],
    icon: 'folder_zip',
    name: 'zip',
  },
} as const;

@Component({
  selector: 'f-file-uploader',
  templateUrl: './file-uploader.component.html',
  styleUrls: ['./file-uploader.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FileUploaderComponent implements OnInit, OnChanges {
  @Input() files: FileUploadSpec;
  @Input() url: string;
  @Input() method = 'POST';
  @Input() payload?: unknown;
  // Per-file limit in bytes; larger files are rejected before upload.
  @Input() maxFileSize?: number | null;
  // Replaces the single POST to url, e.g. to upload in chunks. Receives the chosen files by zone name.
  @Input() uploader?: (files: Record<string, File>) => Observable<UploadEvent>;

  @Input() onBeforeUpload?: () => void;
  @Input() onSuccess?: (response) => void;
  @Input() onFailure?: (response) => void;
  @Input() onRequestDenied?: (supportId: string) => void;
  @Input() onComplete?: () => void;
  @Input() onClickFailureCancel?: () => void;

  @Input() isUploading: boolean;
  @Input() isReady: boolean;
  @Input() showName: boolean = true;
  @Input() asButton: boolean = false;
  @Input() disabled = false;
  @Input() singleDropZone: boolean = false;
  @Input() showUploadButton: boolean = true;
  @Input() resetAfterUpload: boolean = true;

  @Input() initiateUpload?: () => void;

  // HACK: workaround for TypeScript -> Coffeescript communication
  // Once all parent components such as upload-submission-modal are migrated..
  // .. these *wont* be necessary anymore
  // Parent components should declare the file-uploader using @ViewChild() and directly call initiateUpload()
  @Output() isReadyChange: EventEmitter<boolean> = new EventEmitter();
  @Output() uploadReady: EventEmitter<() => void> = new EventEmitter();

  public readonly ACCEPTED_TYPES = ACCEPTED_TYPES;

  public showUploader: boolean = false;
  public uploadingInfo: UploadingInfo = null;

  public shownUploadZones: UploadZone[] = [];
  public uploadZones: UploadZone[] = [];
  public dropSupported: boolean = true;
  private uploadRequestedAt: Date | null = null;

  constructor(
    private httpClient: HttpClient,
    private constants: DoubtfireConstants,
    private dialog: MatDialog,
  ) {}

  private externalName: string = 'OnTrack';

  ngOnInit(): void {
    this.showUploader = !this.asButton;
    this.createUploadZones(this.files);

    this.uploadReady.emit(this.initiateUploadInternal.bind(this));

    if (!this.onClickFailureCancel) {
      this.onClickFailureCancel = this.resetUploader;
    }

    this.resetUploader();

    this.constants.ExternalName.subscribe((name) => {
      this.externalName = name;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['disabled'] &&
      this.disabled &&
      !this.isUploading &&
      !changes['disabled'].firstChange
    ) {
      this.resetUploader();
    }
    if (changes['files']) {
      this.createUploadZones(changes.files.currentValue);
      this.updateReadyState(this.readyToUpload());
    }
  }

  public backToUpload() {
    this.isUploading = false;
    this.uploadingInfo = null;
  }

  public onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  public onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
  }

  public onFileDropped(event: DragEvent, upload: UploadZone) {
    event.preventDefault();
    event.stopPropagation();

    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.setUploadFile(upload, file);
    }
  }

  public onFileSelected(event: Event, upload: UploadZone) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.setUploadFile(upload, file);
    }
    input.value = '';
  }

  private setUploadFile(upload: UploadZone, file: File) {
    if (this.disabled) {
      return;
    }
    if (this.maxFileSize && file.size > this.maxFileSize) {
      upload.model = null;
      upload.display.tooLarge = true;
      setTimeout(() => {
        upload.display.tooLarge = false;
      }, 5000);
      this.updateReadyState(this.readyToUpload());
      return;
    }
    upload.display.tooLarge = false;
    upload.model = [file];
    this.validateFiles();
  }

  get maxFileSizeMb(): number | null {
    return this.maxFileSize ? Math.floor(this.maxFileSize / 1_000_000) : null;
  }

  validateFiles() {
    for (const upload of this.shownUploadZones) {
      if (upload.model?.length) {
        const name: string = upload.model[0].name.toLowerCase();
        const accepts: string[] = upload.accepts.map((ext: string) => ext.toLowerCase());
        const valid = accepts.some((ext) => name.endsWith(ext));
        if (!valid) {
          upload.model = null;
          upload.display.error = true;
          setTimeout(() => {
            upload.display.error = null;
          }, 5000);
        }
      }
    }
    this.refreshShownUploadZones();
    this.updateReadyState(this.readyToUpload());
  }

  clearEnqueuedUpload(upload: UploadZone) {
    upload.model = null;
    this.refreshShownUploadZones();
    this.updateReadyState(this.readyToUpload());
  }

  readyToUpload(): boolean {
    return this.uploadZones.every((zone) => zone.model?.length);
  }

  updateReadyState(ready: boolean) {
    this.isReady = ready;
    this.isReadyChange.emit(ready);
  }

  resetUploader() {
    this.uploadingInfo = null;
    this.isUploading = false;
    this.showUploader = !this.asButton;
    for (const upload of this.uploadZones) {
      upload.model = null;
    }
    this.refreshShownUploadZones();
    this.updateReadyState(this.readyToUpload());
  }

  initiateUploadInternal() {
    if (this.disabled || !this.readyToUpload()) {
      return;
    }
    if (this.onBeforeUpload) {
      this.onBeforeUpload();
    }

    this.uploadRequestedAt = new Date();

    this.uploadingInfo = {
      progress: 5,
      success: null,
      error: null,
      complete: false,
    };

    this.isUploading = true;

    if (this.uploader) {
      this.startCustomUpload();
      return;
    }

    sendUploadForm(
      this.httpClient,
      this.method ?? 'POST',
      this.url,
      buildUploadForm(this.selectedFiles(), this.payload),
      {
        onProgress: (progress) => {
          this.uploadingInfo.progress = progress;
        },
        onResponse: (status, body) => this.handleUploadResponse(status, body),
      },
    );
  }

  private selectedFiles(): Record<string, File> {
    const files: Record<string, File> = {};
    for (const zone of this.uploadZones) {
      if (zone.model?.length) {
        files[zone.name] = zone.model[0];
      }
    }
    return files;
  }

  private startCustomUpload(): void {
    const files = this.selectedFiles();

    this.uploader(files).subscribe({
      next: (event) => {
        if (event.type === 'progress') {
          this.uploadingInfo.progress = event.progress;
        } else {
          this.handleUploadResponse(200, event.body);
        }
      },
      error: (error: unknown) => this.handleUploadResponse(-1, error),
    });
  }

  private handleUploadResponse(status: number, responseBody: unknown): void {
    setTimeout(() => {
      this.uploadingInfo.complete = true;
      const outcome = interpretUploadResponse(status, responseBody, this.externalName);

      switch (outcome.kind) {
        case 'denied':
          this.uploadingInfo.success = false;
          this.uploadingInfo.error = UPLOAD_BLOCKED_MESSAGE;
          if (this.onRequestDenied) {
            this.onRequestDenied(outcome.supportId);
          } else {
            showRequestDeniedDialog(this.dialog, outcome.supportId, this.uploadRequestedAt);
          }
          break;
        case 'success':
          this.onSuccess?.(outcome.response);
          this.uploadingInfo.success = true;
          setTimeout(() => {
            this.onComplete?.();
            if (this.resetAfterUpload) {
              this.resetUploader();
            }
          }, 2500);
          break;
        case 'failure':
          this.onFailure?.(outcome.response);
          this.uploadingInfo.success = false;
          this.uploadingInfo.error = outcome.error;
          break;
      }
    }, 2000);
  }

  // onClickFailureCancelInternal() {
  //   console.log('onClickFailureCancelInternal');
  // }

  refreshShownUploadZones = () => {
    if (this.singleDropZone) {
      const firstEmpty = this.uploadZones.find((z) => !z.model || z.model.length === 0);
      this.shownUploadZones = firstEmpty ? [firstEmpty] : [];
    }
  };

  createUploadZones(files: FileUploadSpec) {
    const zones = Object.entries(files).map(([uploadName, uploadData]) => {
      const uploadType = uploadData.type === 'archive' ? 'zip' : uploadData.type;
      const typeData = ACCEPTED_TYPES[uploadType];
      if (!typeData) {
        throw new Error(`Invalid type provided to File Uploader ${uploadData.type}`);
      }

      return {
        name: uploadName,
        model: null,
        accept: `.${typeData.extensions.join(',.')}`,
        accepts: typeData.extensions,
        rejects: null,
        display: {
          name: uploadData.name,
          icon: typeData.icon,
          type: typeData.name,
          error: false,
          tooLarge: false,
        },
      };
    });

    this.shownUploadZones = this.singleDropZone ? [zones[0]] : zones;
    this.uploadZones = zones;
  }
}
