import {HttpClient} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, OnDestroy, OnInit} from '@angular/core';
import {EMPTY, Subject, Subscription, catchError, finalize, merge, switchMap, timer} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';

type ActivityWindow =
  'fiveMinutes' | 'fifteenMinutes' | 'thirtyMinutes' | 'oneHour' | 'twentyFourHours' | 'sevenDays';

interface InstitutionStatistics {
  activeUsers: Record<ActivityWindow, number>;
  totalUsers: number;
  diskSpaceGb: number | null;
  studentWorkStorage: {usedGb: number; totalGb: number} | null;
  studentWorkUsage: {
    usedGb: number;
    usedBytes?: number;
    currentBytes?: number;
    checkpointBytes?: number;
    categories?: Record<string, number>;
    fileTypes?: Record<string, number>;
    fileCount?: number;
    currentFileCount?: number;
    calculatedAt: string;
    durationSeconds: number;
  } | null;
  sidekiq: {
    activeJobs: {jobClass: string; queue: string}[];
    queuedJobs: number;
    queues: {name: string; size: number}[];
  } | null;
  portfolioCompilation: {
    queuedProjects: number;
    waitingProjects: number;
    claimedProjects: number;
  };
}

interface StorageSlice {
  key: string;
  label: string;
  bytes: number;
  color: string;
}

const STORAGE_CATEGORY_LABELS: Record<string, string> = {
  task_pdfs: 'Generated task PDFs',
  task_pdf_backups: 'Task PDF backups',
  portfolio_pdfs: 'Portfolio PDFs',
  portfolio_backups: 'Portfolio PDF backups',
  completed_submissions: 'Submission files',
  submission_history: 'Submission history',
  jplag_reports: 'JPlag reports',
  tii_pdfs: 'Turnitin PDFs',
  unit_content_sites: 'Unit content sites',
  task_files: 'Unit task sheets and resources',
  comment_attachments: 'Comment attachments',
  discussion_attachments: 'Discussion attachments',
  engagement_attachments: 'Engagement attachments',
  analytics: 'Analytics',
  temporary_files: 'Temporary and processing files',
  other: 'Other',
};

const STORAGE_COLORS = [
  '#2563eb',
  '#e11d48',
  '#16a34a',
  '#9333ea',
  '#ea580c',
  '#0891b2',
  '#ca8a04',
  '#4f46e5',
  '#db2777',
  '#65a30d',
  '#0d9488',
  '#7c3aed',
  '#b45309',
  '#0284c7',
  '#be123c',
  '#64748b',
];

@Component({
  selector: 'institution-statistics',
  templateUrl: 'statistics.component.html',
  styleUrls: ['statistics.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StatisticsComponent implements OnInit, OnDestroy {
  public readonly activityWindows: {value: ActivityWindow; label: string}[] = [
    {value: 'fiveMinutes', label: '5 min'},
    {value: 'fifteenMinutes', label: '15 min'},
    {value: 'thirtyMinutes', label: '30 min'},
    {value: 'oneHour', label: '1 hour'},
    {value: 'twentyFourHours', label: '24 hours'},
    {value: 'sevenDays', label: '7 days'},
  ];

  public selectedWindow: ActivityWindow = 'fiveMinutes';
  public statistics?: InstitutionStatistics;
  public loading = true;
  public refreshing = false;
  public error = false;
  public storageMode: 'resources' | 'types' = 'resources';
  public storageSlices: StorageSlice[] = [];
  public storageChartData: {name: string; value: number}[] = [];
  public storageChartColors: {name: string; value: string}[] = [];
  public activeStorageSlice: string | null = null;
  public readonly storageTooltipText = (arc: {data: {name: string; value: number}}): string => {
    const name = arc.data.name
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
    const percentage = this.storagePercentage(arc.data.value).replace('<', '&lt;');
    return `<span class="tooltip-label">${name}</span><span class="tooltip-val">${this.formatBytes(arc.data.value)} · ${percentage}</span>`;
  };

  private readonly refreshRequests: Subject<void> = new Subject();
  private subscription?: Subscription;

  constructor(private httpClient: HttpClient) {}

  public ngOnInit(): void {
    this.subscription = merge(timer(0, 30_000), this.refreshRequests)
      .pipe(
        switchMap(() => {
          this.refreshing = true;
          return this.httpClient.get<InstitutionStatistics>(`${API_URL}/admin/statistics`).pipe(
            catchError(() => {
              this.loading = false;
              this.error = true;
              return EMPTY;
            }),
            finalize(() => {
              this.refreshing = false;
            }),
          );
        }),
      )
      .subscribe((statistics) => {
        this.statistics = statistics;
        this.updateStorageBreakdown();
        this.loading = false;
        this.error = false;
      });
  }

  public ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  public refresh(): void {
    this.refreshRequests.next();
  }

  public formatSize(gb: number): string {
    return gb >= 1024
      ? `${(gb / 1024).toLocaleString(undefined, {minimumFractionDigits: 1, maximumFractionDigits: 2})} TB`
      : `${gb.toLocaleString(undefined, {maximumFractionDigits: 2})} GB`;
  }

  public formatBytes(bytes: number): string {
    if (bytes >= 1024 ** 3) {
      return this.formatSize(bytes / 1024 ** 3);
    }

    if (bytes >= 1024 ** 2) {
      return `${(bytes / 1024 ** 2).toLocaleString(undefined, {maximumFractionDigits: 1})} MB`;
    }

    if (bytes < 1024) {
      return `${bytes.toLocaleString()} B`;
    }

    return `${(bytes / 1024).toLocaleString(undefined, {maximumFractionDigits: 1})} KB`;
  }

  public setStorageMode(mode: 'resources' | 'types'): void {
    this.storageMode = mode;
    this.updateStorageBreakdown();
  }

  public onStorageSliceActivate(event: {value?: {name?: string}}): void {
    this.activeStorageSlice = event.value?.name ?? null;
  }

  public onStorageSliceDeactivate(event: {value?: {name?: string}}): void {
    if (this.activeStorageSlice === event.value?.name) {
      this.activeStorageSlice = null;
    }
  }

  private updateStorageBreakdown(): void {
    this.activeStorageSlice = null;
    const usage = this.statistics?.studentWorkUsage;
    const values = this.storageMode === 'resources' ? usage?.categories : usage?.fileTypes;
    if (!values) {
      this.storageSlices = [];
      this.storageChartData = [];
      this.storageChartColors = [];
      return;
    }

    const entries = Object.entries(values)
      .filter(([, bytes]) => bytes > 0)
      .sort((a, b) => b[1] - a[1]);

    if (this.storageMode === 'types' && entries.length > 10) {
      const remaining = entries.splice(10);
      entries.push(['other file types', remaining.reduce((sum, [, bytes]) => sum + bytes, 0)]);
    }

    this.storageSlices = entries.map(([key, bytes], index) => ({
      key,
      label:
        this.storageMode === 'resources'
          ? STORAGE_CATEGORY_LABELS[key] || key
          : this.fileTypeLabel(key),
      bytes,
      color: STORAGE_COLORS[index % STORAGE_COLORS.length],
    }));
    this.storageChartData = this.storageSlices.map((slice) => ({
      name: slice.label,
      value: slice.bytes,
    }));
    this.storageChartColors = this.storageSlices.map((slice) => ({
      name: slice.label,
      value: slice.color,
    }));
  }

  public storagePercentage(bytes: number): string {
    const total = this.storageSlices.reduce((sum, slice) => sum + slice.bytes, 0);
    const percentage = total ? (bytes / total) * 100 : 0;
    return percentage > 0 && percentage < 0.1 ? '<0.1%' : `${percentage.toFixed(1)}%`;
  }

  private fileTypeLabel(key: string): string {
    switch (key) {
      case 'directory':
        return 'Directory metadata';
      case 'pdf backup':
        return 'PDF backups';
      case 'no extension':
        return 'No extension';
      case 'symlink':
        return 'Symbolic links';
      case 'other file types':
        return 'Other file types';
      default:
        return `.${key}`;
    }
  }

  public get activeUsers(): number {
    return this.statistics?.activeUsers[this.selectedWindow] ?? 0;
  }
}
