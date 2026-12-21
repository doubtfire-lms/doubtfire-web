import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import {MatAccordion} from '@angular/material/expansion';
import {Subscription, finalize} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {TaskSimilarity} from 'src/app/api/models/task-similarity';
import {TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskSimilarityService} from 'src/app/api/services/task-similarity.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {JplagReportViewerComponent} from 'src/app/projects/states/jplag/jplag-report-viewer.component';
import {SelectedTaskService} from '../../../../selected-task.service';

@Component({
  selector: 'f-task-similarity-view',
  templateUrl: './task-similarity-view.component.html',
  styleUrls: ['./task-similarity-view.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskSimilarityViewComponent implements OnChanges, OnDestroy {
  @Input() task: Task;
  @ViewChild(MatAccordion) accordion: MatAccordion;
  @ViewChild('jplagViewer') jplagViewer!: JplagReportViewerComponent;
  panelOpenState = false;
  jplagOpenState = false;
  loadingSimilarities = false;
  similaritiesLoadError = false;
  loadingJplagReportFor: TaskSimilarity | null = null;
  private similaritiesSubscription?: Subscription;
  private taskEventsSubscription?: Subscription;

  constructor(
    private taskSimilarityService: TaskSimilarityService,
    private alertsService: AlertService,
    private selectedTaskService: SelectedTaskService,
    private fileDownloaderService: FileDownloaderService,
    private taskEventsService: TaskEventsService,
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (!changes.task) {
      return;
    }

    this.taskEventsSubscription?.unsubscribe();
    this.loadSimilarities();
    if (this.task?.moduleTaskId) {
      this.taskEventsSubscription = this.taskEventsService
        .eventsFor(this.task)
        .subscribe((event) => {
          if (
            event === 'submission_processed' ||
            event === 'submission_failed' ||
            event === 'reconnected'
          ) {
            this.loadSimilarities();
          }
        });
    }
  }

  private loadSimilarities(): void {
    this.similaritiesSubscription?.unsubscribe();
    this.jplagOpenState = false;
    this.loadingJplagReportFor = null;
    this.similaritiesLoadError = false;
    const task = this.task;
    this.loadingSimilarities = !!task?.id;
    if (task?.id) {
      if (task.moduleTaskId) {
        task.similarityCache.clear();
      }
      this.similaritiesSubscription = task
        .fetchSimilarities()
        .pipe(finalize(() => (this.loadingSimilarities = false)))
        .subscribe({
          next: (similarities) => {
            task.similarityFlag = similarities.some((similarity) => similarity.flagged);
          },
          error: () => {
            this.similaritiesLoadError = true;
          },
        });
    }
  }

  ngOnDestroy(): void {
    this.similaritiesSubscription?.unsubscribe();
    this.taskEventsSubscription?.unsubscribe();
    this.loadingJplagReportFor = null;
  }

  toggleFlag(e: Event, similarity: TaskSimilarity) {
    e.stopPropagation();
    similarity.flagged = !similarity.flagged;
    this.taskSimilarityService
      .update({taskId: similarity.task.id, id: similarity.id}, {entity: similarity})
      .subscribe((_) => {
        this.alertsService.success('Similarity flag updated');
        similarity.task.similarityFlag = similarity.task.similarityCache.currentValues
          .map((s) => {
            return s.flagged;
          })
          .reduce((a, b) => a || b, false);
        this.selectedTaskService.checkFooterHeight();
      });
  }

  openReport(e: Event, similarity: TaskSimilarity) {
    e.stopPropagation();
    // Open similarity report in new tab
    similarity.fetchSimilarityReportUrl().subscribe({
      next: (url) => {
        window.open(url, '_blank');
      },
      error: (err) => {
        this.alertsService.error(`Error accessing TurnItIn: ${err}`);
      },
    });
  }

  viewJplagReport(similarity: TaskSimilarity) {
    // Students are identified by their username in JPlag reports (configured by API)
    // In most cases, usernames are a combination of their first and last names
    this.loadingJplagReportFor = similarity;
    this.fileDownloaderService.downloadBlob(
      this.task.definition.getJplagReportUrl(),
      (url: string) => {
        // Reports over 10 MB arrive in ranged parts; only the stitched url holds them all
        fetch(url)
          .then((response) => response.blob())
          .then((report) => {
            this.fileDownloaderService.releaseBlob(url);
            if (this.loadingJplagReportFor !== similarity) {
              return;
            }
            return this.jplagViewer.openComparison(
              report,
              similarity.task.project.student.username,
              similarity.otherStudent.username,
            );
          })
          .then(() => {
            if (this.loadingJplagReportFor === similarity) {
              this.jplagOpenState = true;
              this.loadingJplagReportFor = null;
            }
          })
          .catch((error) => {
            console.error(error);
            if (this.loadingJplagReportFor === similarity) {
              this.loadingJplagReportFor = null;
            }
          });
      },
      (error) => {
        console.error(error);
        if (this.loadingJplagReportFor === similarity) {
          this.loadingJplagReportFor = null;
        }
      },
    );
  }
}
