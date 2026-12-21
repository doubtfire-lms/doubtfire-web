import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import {MatTabChangeEvent} from '@angular/material/tabs';
import {UnitRole} from 'src/app/api/models/doubtfire-model';
import {Task} from 'src/app/api/models/task';
import {UserService} from 'src/app/api/services/user.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {
  prefersSubmissionPdf,
  saveSubmissionViewerPreference,
} from 'src/app/common/task-file-viewer/submission-viewer-preference';

enum InboxDashboardTab {
  submission = 0,
  taskSheet = 1,
  similarities = 2,
  overseer = 3,
  staffNotes = 4,
  tutorNotes = 5,
}

@Component({
  selector: 'f-inbox-dashboard',
  templateUrl: './inbox-dashboard.component.html',
  styleUrls: ['./inbox-dashboard.component.scss'],
  host: {'class': 'block h-full'},
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class InboxDashboardComponent implements OnChanges {
  @Input() task: Task;
  @Output() visiblePdfUrlChange: EventEmitter<string> = new EventEmitter();

  public readonly InboxDashboardTab = InboxDashboardTab;
  public currentTab: InboxDashboardTab = InboxDashboardTab.submission;
  public currentIndex = InboxDashboardTab.submission;
  public showSubmissionPdf = true;

  constructor(
    private fileDownloader: FileDownloaderService,
    private userService: UserService,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.task) {
      this.selectDefaultTab();
    }
  }

  onTabChange(event: MatTabChangeEvent): void {
    this.setSelectedTab(event.index as InboxDashboardTab);
  }

  downloadSubmission(): void {
    if (!this.task?.hasPdf) {
      return;
    }

    this.fileDownloader.downloadFile(this.task.submissionUrl(true), 'submission.pdf');
  }

  downloadSubmittedFiles(): void {
    if (!this.task) {
      return;
    }

    this.fileDownloader.downloadFile(this.task.submittedFilesUrl(), 'submitted-files.zip');
  }

  public toggleSubmissionView(): void {
    this.showSubmissionPdf = !this.submissionPdfVisible;
    saveSubmissionViewerPreference(this.showSubmissionPdf);
    this.setSelectedTab(InboxDashboardTab.submission);
  }

  public get submissionPdfVisible(): boolean {
    return (
      this.currentTab === InboxDashboardTab.submission &&
      this.showSubmissionPdf &&
      !!this.task?.hasPdf
    );
  }

  public get overseerEnabled(): boolean {
    return this.task?.overseerEnabled ?? false;
  }

  private selectDefaultTab(): void {
    this.showSubmissionPdf = prefersSubmissionPdf();
    if (this.task) {
      this.setSelectedTab(InboxDashboardTab.submission);
    } else {
      this.currentTab = InboxDashboardTab.submission;
      this.currentIndex = InboxDashboardTab.submission;
      this.visiblePdfUrlChange.emit(null);
    }
  }

  private setSelectedTab(tab: InboxDashboardTab): void {
    this.currentTab = tab;
    this.currentIndex = tab;
    this.visiblePdfUrlChange.emit(this.pdfUrlForTab(tab));
  }

  private pdfUrlForTab(tab: InboxDashboardTab): string {
    if (!this.task) {
      return null;
    }

    switch (tab) {
      case InboxDashboardTab.submission:
        return this.showSubmissionPdf && this.task.hasPdf ? this.task.submissionPreviewUrl() : null;
      case InboxDashboardTab.taskSheet:
        if (this.task.definition?.hasContentLink) {
          return null;
        }

        return this.task.definition?.hasTaskSheet ? this.task.definition.getTaskPDFUrl() : null;
      default:
        return null;
    }
  }

  public get currentUnitRole(): UnitRole | undefined {
    const currentUser = this.userService.currentUser;
    return this.task.unit.staff.find((ur) => ur.user.id === currentUser.id);
  }

  public get canAccessTutorNotes(): boolean {
    const tutor = this.task.tutor;
    if (!tutor) {
      return false;
    }

    if (!this.currentUnitRole && this.userService.currentUser?.systemRole !== 'Admin') {
      return false;
    }

    // Ensure the unit is mapped correctly to access the mentor
    tutor.unit = this.task.unit;

    const canAccess =
      this.userService.currentUser?.systemRole === 'Admin' ||
      this.currentUnitRole?.role === 'Convenor' ||
      (tutor.mentor && tutor.mentor.id === this.currentUnitRole?.id);

    return canAccess;
  }
}
