import {ChangeDetectionStrategy, ChangeDetectorRef, Component, Input} from '@angular/core';
import {Observable} from 'rxjs';
import {ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {ModuleTaskDefinitionService} from 'src/app/api/services/module-task-definition.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {AlertService} from 'src/app/common/services/alert.service';

@Component({
  selector: 'f-task-definition-scorm',
  templateUrl: 'task-definition-scorm.component.html',
  styleUrls: ['task-definition-scorm.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskDefinitionScormComponent {
  @Input() taskDefinition: TaskDefinition | ModuleTaskDefinition;

  constructor(
    private fileDownloaderService: FileDownloaderService,
    private alerts: AlertService,
    private taskDefinitionService: TaskDefinitionService,
    private moduleTaskDefinitionService: ModuleTaskDefinitionService,
    private changeDetector: ChangeDetectorRef,
  ) {}

  public get isUnitTask(): boolean {
    return this.taskDefinition instanceof TaskDefinition;
  }

  public get canUpload(): boolean {
    return this.isUnitTask || !!this.taskDefinition.id;
  }

  /**
   * Open the SCORM test in a new tab - using preview mode.
   */
  public previewScormTest() {
    if (this.taskDefinition instanceof TaskDefinition) {
      this.taskDefinition.previewScormTest();
    }
  }

  public downloadScormData() {
    const task = this.taskDefinition;
    const url =
      task instanceof TaskDefinition
        ? task.getScormDataUrl(true)
        : this.moduleTaskDefinitionService.fileUrl(task, 'scorm_data');
    this.fileDownloaderService.downloadFile(url, task.name + '-SCORM.zip');
  }

  public removeScormData() {
    const task = this.taskDefinition;
    const deleteFile: Observable<unknown> =
      task instanceof TaskDefinition
        ? task.deleteScormData()
        : this.moduleTaskDefinitionService.deleteFile(task, 'scorm_data');
    deleteFile.subscribe({
      next: () => {
        this.alerts.success('Deleted SCORM test data', 2000);
        this.changeDetector.markForCheck();
      },
      error: (message) => this.alerts.error(message, 6000),
    });
  }

  public uploadScormData(files: ArrayLike<File>) {
    // console.log(Array.from(files).map((f) => f.type));
    const validMimeTypes = ['application/zip', 'application/x-zip-compressed', 'multipart/x-zip'];
    const validFiles = Array.from(files as ArrayLike<File>).filter((f) =>
      validMimeTypes.includes(f.type),
    );
    if (validFiles.length > 0) {
      const file = validFiles[0];
      const task = this.taskDefinition;
      const upload: Observable<unknown> =
        task instanceof TaskDefinition
          ? this.taskDefinitionService.uploadScormData(task, file)
          : this.moduleTaskDefinitionService.uploadFile(task, 'scorm_data', file);
      upload.subscribe({
        next: () => {
          this.alerts.success('Uploaded SCORM test data', 2000);
          task.hasScormData = true;
          this.changeDetector.markForCheck();
        },
        error: (message) => this.alerts.error(message, 6000),
      });
    } else {
      this.alerts.error('Please drop a zip file to upload SCORM test data for this task', 6000);
    }
  }
}
