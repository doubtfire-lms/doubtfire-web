import {ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {Subscription} from 'rxjs';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {
  ContentRoute,
  TaskContentContext,
  UnitContentSite,
  defaultTaskSheetRoute,
  normalizeContentRoute,
} from 'src/app/api/models/unit-content-link';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {UnitContentSiteService} from 'src/app/api/services/unit-content-site.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {UnitContentViewerComponent} from 'src/app/projects/states/content/unit-content-viewer.component';

@Component({
  selector: 'f-task-definition-resources',
  templateUrl: 'task-definition-resources.component.html',
  styleUrls: ['task-definition-resources.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskDefinitionResourcesComponent implements OnChanges, OnDestroy {
  @Input() taskDefinition: TaskDefinition;
  @Input() readOnly = false;

  readonly sources = [
    {context: 'task_definition', label: 'Task Sheet', format: 'PDF'},
    {context: 'task_definition_resource', label: 'Task Resources', format: 'ZIP'},
  ] as const;
  sites: UnitContentSite[] = [];
  loading = false;
  loadFailed = false;
  private siteRequest?: Subscription;

  constructor(
    private fileDownloaderService: FileDownloaderService,
    private alerts: AlertService,
    private taskDefinitionService: TaskDefinitionService,
    private contentSites: UnitContentSiteService,
    private dialog: MatDialog,
  ) {}

  public get unit(): Unit {
    return this.taskDefinition?.unit;
  }

  ngOnChanges(): void {
    this.siteRequest?.unsubscribe();
    if (!this.readOnly || this.taskDefinition.inheritedFromProgram) {
      this.loadSites();
    }
  }

  ngOnDestroy(): void {
    this.siteRequest?.unsubscribe();
  }

  loadSites(): void {
    this.loading = true;
    this.loadFailed = false;
    this.siteRequest = this.contentSites.getForUnit(this.unit).subscribe({
      next: (sites) => {
        this.sites = sites;
        this.loading = false;
      },
      error: () => {
        this.loadFailed = true;
        this.loading = false;
      },
    });
  }

  get defaultSheetRoute(): string {
    return defaultTaskSheetRoute(this.taskDefinition.abbreviation);
  }

  filePaths(siteId: number): string[] {
    return this.sites.find((site) => site.id === siteId)?.filePaths ?? [];
  }

  selectSite(context: TaskContentContext, siteId: number | null): void {
    const task = this.taskDefinition;
    const isSheet = context === 'task_definition';
    const saved = isSheet ? task.contentLink : task.taskResourceLink;
    const current = task.contentLinkChanges[context] ?? saved;
    let route = current?.route || saved?.route || '';
    if (isSheet) {
      route ||= this.defaultSheetRoute;
    } else if (!siteId || !this.filePaths(siteId).includes(route)) {
      route = '';
    }
    this.updateSource(context, siteId, route);
  }

  updateSource(context: TaskContentContext, unitContentSiteId: number | null, route: string): void {
    const task = this.taskDefinition;
    const saved = context === 'task_definition' ? task.contentLink : task.taskResourceLink;
    const changes = {...task.contentLinkChanges};
    if (
      (saved?.unitContentSiteId ?? null) === unitContentSiteId &&
      (!unitContentSiteId || saved.route === route)
    ) {
      delete changes[context];
    } else {
      changes[context] = {unitContentSiteId, route};
    }
    task.contentLinkChanges = changes;
  }

  previewSheet(source: ContentRoute): void {
    const site = this.sites.find((site) => site.id === source.unitContentSiteId);
    UnitContentViewerComponent.openPreview(this.dialog, {
      contentRoute: normalizeContentRoute(source.route || this.defaultSheetRoute),
      contentSiteId: source.unitContentSiteId,
      contentVersion: site?.contentVersion,
      unit: this.unit,
    });
  }

  public downloadTaskSheet() {
    this.fileDownloaderService.downloadFile(
      this.taskDefinition.getTaskPDFUrl(),
      this.taskDefinition.name + '.pdf',
    );
  }

  public downloadTaskResources() {
    this.fileDownloaderService.downloadFile(
      this.taskDefinition.getTaskResourcesUrl(true),
      this.taskDefinition.taskResourceLink?.route.split('/').pop() ||
        this.taskDefinition.name + '.zip',
    );
  }

  public removeTaskSheet() {
    this.taskDefinition.deleteTaskSheet().subscribe({
      next: () => this.alerts.success('Deleted task sheet', 2000),
      error: (message) => this.alerts.error(message, 6000),
    });
  }

  public removeTaskResources() {
    this.taskDefinition.deleteTaskResources().subscribe({
      next: () => this.alerts.success('Deleted task resources', 2000),
      error: (message) => this.alerts.error(message, 6000),
    });
  }

  public uploadTaskSheet(files: ArrayLike<File>) {
    const validFiles = Array.from(files as ArrayLike<File>).filter(
      (f) => f.type === 'application/pdf',
    );
    if (validFiles.length > 0) {
      const file = validFiles[0];
      const taskDefinition = this.taskDefinition;
      this.taskDefinitionService.uploadTaskSheet(taskDefinition, file).subscribe({
        next: () => {
          this.alerts.success('Uploaded task sheet', 2000);
          taskDefinition.hasTaskSheet = true;
        },
        error: (message) => this.alerts.error(message, 6000),
      });
    } else {
      this.alerts.error('Please drop a PDF to upload for this task', 6000);
    }
  }

  public uploadTaskResources(files: ArrayLike<File>) {
    const validFiles = Array.from(files as ArrayLike<File>).filter(
      (f) => f.type === 'application/zip' || f.type === 'application/x-zip-compressed',
    );
    if (validFiles.length > 0) {
      const file = validFiles[0];
      const taskDefinition = this.taskDefinition;
      this.taskDefinitionService.uploadTaskResources(taskDefinition, file).subscribe({
        next: () => {
          this.alerts.success('Uploaded task resources', 2000);
          taskDefinition.hasUploadedTaskResources = true;
          taskDefinition.hasTaskResources = true;
        },
        error: (message) => this.alerts.error(message, 6000),
      });
    } else {
      this.alerts.error('Please drop a Zip to upload for this task', 6000);
    }
  }
}
