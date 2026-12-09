import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {GradeService} from 'src/app/common/services/grade.service';

@Component({
  selector: 'f-task-definition-general',
  templateUrl: 'task-definition-general.component.html',
  styleUrls: ['task-definition-general.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskDefinitionGeneralComponent {
  @Input() taskDefinition: TaskDefinition | ModuleTaskDefinition;

  constructor(private gradeService: GradeService) {}

  public get grades(): {value: number; viewValue: string}[] {
    return this.gradeService.gradeViewDataFor(this.unit);
  }

  public get unit(): Unit {
    return this.unitTask?.unit;
  }

  public get unitTask(): TaskDefinition | null {
    return this.taskDefinition instanceof TaskDefinition ? this.taskDefinition : null;
  }
}
