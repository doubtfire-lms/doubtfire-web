import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';

@Component({
  selector: 'f-task-details-view',
  templateUrl: './task-details-view.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FTaskDetailsViewComponent {
  @Input() taskDef: TaskDefinition;
  @Input() unit: Unit;

  get assessmentSettings(): string[] {
    const task = this.taskDef;
    return [
      task.staffManagedTask && 'Staff-managed task',
      task.restrictStatusUpdates && 'Status updates restricted',
      task.assessInPortfolioOnly && 'Assessed in portfolio only',
      task.requiresDiscussion && 'Discussion required',
      task.isGraded && 'Graded',
      task.maxQualityPts > 0 && `Quality stars (max ${task.maxQualityPts})`,
      task.assessmentEnabled && 'Automated assessment',
      task.scormEnabled && 'SCORM test',
    ].filter(Boolean);
  }
}
