import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';

@Component({
  selector: 'f-task-definition-options',
  templateUrl: 'task-definition-options.component.html',
  styleUrls: ['task-definition-options.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskDefinitionOptionsComponent {
  @Input() taskDefinition: TaskDefinition | ModuleTaskDefinition;
  constructor(private confirmationModal: ConfirmationModalService) {}

  public get unitTask(): TaskDefinition | null {
    return this.taskDefinition instanceof TaskDefinition ? this.taskDefinition : null;
  }

  public onToggleAssessInPortfolioOnly() {
    if (!this.taskDefinition.assessInPortfolioOnly) {
      return;
    }

    const task = this.taskDefinition;
    setTimeout(() => {
      task.assessInPortfolioOnly = false;

      this.confirmationModal.show(
        `Enable Assess in Portfolio Only?`,
        `Enabling Assess in Portfolio Only will update all overdue tasks for ${task.name} to the Assess in Portfolio state`,
        () => {
          task.assessInPortfolioOnly = true;
        },
      );
    });
  }
}
