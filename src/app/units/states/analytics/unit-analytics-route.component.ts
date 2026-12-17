import {formatDate} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  Input,
  LOCALE_ID,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable, Subscription, first, of, switchMap} from 'rxjs';
import {SidekiqJob} from 'src/app/api/models/sidekiq-job';
import {Unit} from 'src/app/api/models/unit';
import {UnitService} from 'src/app/api/services/unit.service';
import {UserService} from 'src/app/api/services/user.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {SidekiqProgressModalService} from 'src/app/common/modals/sidekiq-progress-modal/sidekiq-progress-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {TabManagementBase} from 'src/app/common/tabs/tab-management';

type AnalyticsTabKey =
  'progress' | 'tasks-awaiting-feedback' | 'resubmissions' | 'tutor-times' | 'download-data';

interface AnalyticsTab {
  label: string;
  routeSegment: AnalyticsTabKey;
}

@Component({
  selector: 'f-unit-analytics',
  templateUrl: 'unit-analytics-route.component.html',
  styleUrls: ['unit-analytics-route.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UnitAnalyticsComponent
  extends TabManagementBase<AnalyticsTab>
  implements OnInit, OnDestroy
{
  @Input() public unit$: Observable<Unit>;

  public unit: Unit;

  public readonly tabs: AnalyticsTab[] = [
    {label: 'Progress', routeSegment: 'progress'},
    // {label: 'Tasks Awaiting Feedback', routeSegment: 'tasks-awaiting-feedback'},
    // {label: 'Resubmissions', routeSegment: 'resubmissions'},
    {label: 'Tutor Times', routeSegment: 'tutor-times'},
    {label: 'Download Data', routeSegment: 'download-data'},
  ];

  public currentTab: AnalyticsTab = this.tabs[0];

  protected readonly routeSegment = 'analytics';

  private subscriptions: Subscription[] = [];

  constructor(
    private sidekiqProgressModalService: SidekiqProgressModalService,
    private alertsService: AlertService,
    private fileDownloaderService: FileDownloaderService,
    private userService: UserService,
    private unitService: UnitService,
    router: Router,
    route: ActivatedRoute,
    @Inject(LOCALE_ID) private locale: string,
  ) {
    super(route, router);
  }

  ngOnInit(): void {
    this.updateCurrentTabFromState(this.route.snapshot.paramMap.get('tab'));
    this.unit$ = this.unit$ ?? of(this.route.parent.snapshot.data.unit);
    this.subscriptions.push(
      this.unit$
        .pipe(
          first(),
          switchMap((unit) => this.unitService.loadDetails(unit.id)),
        )
        .subscribe({
          next: (unit) => {
            this.unit = unit;
          },
          error: (error) => {
            this.alertsService.error(`Error loading unit: ${error}`, 8000);
          },
        }),
      this.route.paramMap.subscribe((params) => this.updateCurrentTabFromState(params.get('tab'))),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  get role() {
    return this.unit?.staff.find((s) => s.user.id === this.userService.currentUser.id)?.role;
  }

  get isAdmin() {
    return this.userService.currentUser?.systemRole === 'Admin';
  }

  public getTaskCompletionCsv() {
    this.downloadCsv(
      this.unit.downloadTaskCompletionCsv(),
      'Task Completion Stats CSV',
      `${this.unit.code}-task-completion-stats.csv`,
    );
  }

  public getTutorAssessmentCsv() {
    this.downloadCsv(
      this.unit.downloadTutorAssessmentCsv(),
      'Tutor Assessment Stats CSV',
      `${this.unit.code}-tutor-assessment-stats.csv`,
    );
  }

  public getTasksAwaitingFeedbackCsv() {
    this.downloadCsv(
      this.unit.downloadTasksAwaitingFeedbackCsv(),
      'Tasks Awaiting Feedback CSV',
      `${this.unit.code}-tasks-awaiting-feedback.csv`,
    );
  }

  public getTaskAssessmentCountCsv() {
    this.downloadCsv(
      this.unit.downloadTaskAssessmentCountsCsv(),
      'Task Assessment Counts CSV',
      `${this.unit.code}-task-assessment-counts.csv`,
    );
  }

  public getOverflowTaskClaimsCsv() {
    const timestamp = formatDate(new Date(), 'd-MMMM-y-HHmm', this.locale).toLowerCase();

    this.downloadCsv(
      this.unit.downloadOverflowTaskClaimsCsv(),
      'Overflow Task Claims CSV',
      `${this.unit.code}-overflow-task-claims-${timestamp}.csv`,
    );
  }

  public readonly downloadCsv = (
    newJob: Observable<SidekiqJob>,
    title: string,
    filename: string,
  ) => {
    newJob.subscribe({
      next: (job) => {
        if (!job || !job.id) {
          return this.alertsService.error(`Failed to download ${title}`, 6000);
        }
        this.sidekiqProgressModalService.show(`Downloading ${title}`, job.id).subscribe((job) => {
          const blob = new Blob([job.result], {type: 'text/csv'});
          const url = URL.createObjectURL(blob);

          this.fileDownloaderService.downloadBlobToFile(url, filename);
        });
      },
      error: (error) => {
        this.alertsService.error(`Could not download ${title}: ${error}`, 6000);
      },
    });
  };
}
