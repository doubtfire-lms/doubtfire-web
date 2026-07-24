import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { MatTable, MatTableDataSource } from '@angular/material/table';
import { TaskDefinition, UploadRequirement } from 'src/app/api/models/task-definition';
import { Unit } from 'src/app/api/models/unit';
import { DoubtfireConstants } from 'src/app/config/constants/doubtfire-constants';

@Component({
  selector: 'f-task-definition-upload',
  templateUrl: 'task-definition-upload.component.html',
  styleUrls: ['task-definition-upload.component.scss'],
})
export class TaskDefinitionUploadComponent {
  @Input() public taskDefinition: TaskDefinition;
  @ViewChild('upreqTable', {static: true}) table: MatTable<UploadRequirement>;

  public columns: string[] = ['file-name', 'file-type', 'tii-check', 'flag-pct', 'row-actions'];

  constructor(private constants: DoubtfireConstants) {}

  public get unit(): Unit {
    return this.taskDefinition?.unit;
  }

  public addUpReq() {
    this.taskDefinition.uploadRequirements.push({
      key: '',
      type: 'code',
      name: '',
      tiiCheck: false,
      tiiPct: 30,
    });
    this.normalizeUploadRequirementKeys();
    this.table.renderRows();
  }

  public tiiEnabled(): boolean {
    return this.constants.IsTiiEnabled.value;
  }

  public removeUpReq(upreq: UploadRequirement) {
    this.taskDefinition.uploadRequirements = this.taskDefinition.uploadRequirements.filter(
      (anUpReq) => anUpReq !== upreq,
    );
    this.normalizeUploadRequirementKeys();
  }

  private normalizeUploadRequirementKeys(): void {
    this.taskDefinition.uploadRequirements.forEach((requirement, index) => {
      requirement.key = `file${index}`;
    });
  }
}
