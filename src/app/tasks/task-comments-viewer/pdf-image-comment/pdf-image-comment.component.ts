import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import {Project, Task, TaskComment} from 'src/app/api/models/doubtfire-model';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {CommentsModalService} from 'src/app/common/modals/comments-modal/comments-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';

@Component({
  selector: 'pdf-image-comment',
  templateUrl: './pdf-image-comment.component.html',
  styleUrls: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class PdfImageCommentComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() comment: TaskComment;
  @Input() previewEnabled = false;
  @Input() project: Project;
  @Input() task: Task;
  @ViewChild('imagePreview') imagePreview: ElementRef<HTMLElement>;

  public resourceUrl: string = undefined;
  public isLoading = false;
  public loadFailed = false;
  private observer?: IntersectionObserver;
  private viewReady = false;
  private destroyed = false;
  private openWhenLoaded = false;

  constructor(
    private elementRef: ElementRef<HTMLElement>,
    private alerts: AlertService,
    private commentsModalRef: CommentsModalService,
    private fileDownloaderService: FileDownloaderService,
  ) {}

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.observePreview();
  }

  ngOnChanges(): void {
    if (this.viewReady) {
      this.observePreview();
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
    if (this.resourceUrl) {
      this.fileDownloaderService.releaseBlob(this.resourceUrl);
      this.resourceUrl = null;
    }
  }

  private observePreview(): void {
    this.observer?.disconnect();
    if (
      !this.previewEnabled ||
      this.comment.commentType !== 'image' ||
      this.resourceUrl ||
      this.isLoading ||
      !this.imagePreview
    ) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      this.downloadCommentResource();
      return;
    }

    const scrollContainer = this.elementRef.nativeElement.closest('.comments-body');
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.observer?.disconnect();
          this.downloadCommentResource();
        }
      },
      {root: scrollContainer, rootMargin: '400px 0px'},
    );
    this.observer.observe(this.imagePreview.nativeElement);
  }

  private downloadCommentResource(): void {
    if (this.isLoading || this.resourceUrl) {
      return;
    }

    this.isLoading = true;
    this.loadFailed = false;
    const url = this.comment.attachmentUrl;

    this.fileDownloaderService.downloadBlob(
      url,
      (blobUrl) => {
        if (this.destroyed) {
          this.fileDownloaderService.releaseBlob(blobUrl);
          return;
        }
        this.resourceUrl = blobUrl;
        this.isLoading = false;
        if (this.openWhenLoaded) {
          this.openWhenLoaded = false;
          this.commentsModalRef.show(blobUrl, this.comment);
        }
      },
      (error) => {
        if (this.destroyed) {
          return;
        }
        this.isLoading = false;
        this.loadFailed = true;
        this.openWhenLoaded = false;
        this.alerts.error(`Unable to download image comment. ${error}`, 6000);
      },
    );
  }

  public openCommentsModal() {
    if (this.resourceUrl) {
      this.commentsModalRef.show(this.resourceUrl, this.comment);
    } else {
      this.openWhenLoaded = true;
      this.downloadCommentResource();
    }
  }
}
