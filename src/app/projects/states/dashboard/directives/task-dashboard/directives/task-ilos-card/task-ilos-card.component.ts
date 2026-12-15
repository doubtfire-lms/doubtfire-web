import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {LearningOutcome} from 'src/app/api/models/learning-outcome';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';

@Component({
  selector: 'f-task-ilos-card',
  templateUrl: './task-ilos-card.component.html',
  styleUrls: ['./task-ilos-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskIlosCardComponent {
  @Input() iloContextType: 'Unit' | 'TaskDefinition' | 'Course' | 'Global';
  @Input() unit: Unit | undefined;
  @Input() taskDef: TaskDefinition | undefined;
  @Input() staffView = false;

  get learningOutcomes(): readonly LearningOutcome[] {
    if (this.iloContextType === 'TaskDefinition') {
      return this.taskDef?.learningOutcomesCache.currentValues ?? [];
    }
    return this.iloContextType === 'Unit' ? (this.unit?.ilos ?? []) : [];
  }

  getLinkedOutcomes(ilo: LearningOutcome): LearningOutcome[] {
    const unit = this.taskDef?.unit ?? this.unit;
    return ilo.linkedOutcomeIds
      .map(
        (id) => unit?.learningOutcomesCache.get(id) ?? this.taskDef?.learningOutcomesCache.get(id),
      )
      .filter((outcome) => !!outcome);
  }

  public getIloContextLabel(): string {
    switch (this.iloContextType) {
      case 'TaskDefinition':
        return 'Task';
      case 'Unit':
        return 'Unit';
      case 'Course':
        return 'Course';
      case 'Global':
        return 'Global';
      default:
        return 'N/A';
    }
  }
}
