import {ChangeDetectionStrategy, ChangeDetectorRef, Component, Input} from '@angular/core';
import {Observable} from 'rxjs';
import {ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {ModuleTaskDefinitionService} from 'src/app/api/services/module-task-definition.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {AlertService} from 'src/app/common/services/alert.service';

@Component({
  selector: 'f-task-definition-resources',
  templateUrl: 'task-definition-resources.component.html',
  styleUrls: ['task-definition-resources.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskDefinitionResourcesComponent {
  @Input() taskDefinition: TaskDefinition | ModuleTaskDefinition;

  constructor(
    private fileDownloaderService: FileDownloaderService,
    private alerts: AlertService,
    private taskDefinitionService: TaskDefinitionService,
    private moduleTaskDefinitionService: ModuleTaskDefinitionService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  public get canUpload(): boolean {
    return this.taskDefinition instanceof TaskDefinition || !!this.taskDefinition.id;
  }

  public downloadTaskSheet() {
    const task = this.taskDefinition;
    this.fileDownloaderService.downloadFile(
      task instanceof TaskDefinition
        ? task.getTaskPDFUrl()
        : this.moduleTaskDefinitionService.fileUrl(task, 'task_sheet'),
      task.name + '.pdf',
    );
  }

  public downloadTaskResources() {
    const task = this.taskDefinition;
    this.fileDownloaderService.downloadFile(
      task instanceof TaskDefinition
        ? task.getTaskResourcesUrl(true)
        : this.moduleTaskDefinitionService.fileUrl(task, 'task_resources'),
      task.name + '.zip',
    );
  }

  public removeTaskSheet() {
    const task = this.taskDefinition;
    const deleteFile: Observable<unknown> =
      task instanceof TaskDefinition
        ? task.deleteTaskSheet()
        : this.moduleTaskDefinitionService.deleteFile(task, 'task_sheet');
    deleteFile.subscribe({
      next: () => {
        this.alerts.success('Deleted task sheet', 2000);
        this.changeDetector.markForCheck();
      },
      error: (message) => this.alerts.error(message, 6000),
    });
  }

  public removeTaskResources() {
    const task = this.taskDefinition;
    const deleteFile: Observable<unknown> =
      task instanceof TaskDefinition
        ? task.deleteTaskResources()
        : this.moduleTaskDefinitionService.deleteFile(task, 'task_resources');
    deleteFile.subscribe({
      next: () => {
        this.alerts.success('Deleted task resources', 2000);
        this.changeDetector.markForCheck();
      },
      error: (message) => this.alerts.error(message, 6000),
    });
  }

  public uploadTaskSheet(files: ArrayLike<File>) {
    const validFiles = Array.from(files as ArrayLike<File>).filter(
      (f) => f.type === 'application/pdf',
    );
    if (validFiles.length > 0) {
      const file = validFiles[0];
      const task = this.taskDefinition;
      const upload: Observable<unknown> =
        task instanceof TaskDefinition
          ? this.taskDefinitionService.uploadTaskSheet(task, file)
          : this.moduleTaskDefinitionService.uploadFile(task, 'task_sheet', file);
      upload.subscribe({
        next: () => {
          this.alerts.success('Uploaded task sheet', 2000);
          task.hasTaskSheet = true;
          this.changeDetector.markForCheck();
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
      const task = this.taskDefinition;
      const upload: Observable<unknown> =
        task instanceof TaskDefinition
          ? this.taskDefinitionService.uploadTaskResources(task, file)
          : this.moduleTaskDefinitionService.uploadFile(task, 'task_resources', file);
      upload.subscribe({
        next: () => {
          this.alerts.success('Uploaded task resources', 2000);
          task.hasTaskResources = true;
          this.changeDetector.markForCheck();
        },
        error: (message) => this.alerts.error(message, 6000),
      });
    } else {
      this.alerts.error('Please drop a Zip to upload for this task', 6000);
    }
  }
}
