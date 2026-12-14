import {ChangeDetectionStrategy, Component, inject, linkedSignal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {ActivatedRoute} from '@angular/router';
import {BehaviorSubject} from 'rxjs';
import {TaskDefinition, Unit} from 'src/app/api/models/doubtfire-model';

@Component({
  selector: 'f-task-viewer-state',
  templateUrl: './task-viewer-state.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskViewerStateComponent {
  private readonly route = inject(ActivatedRoute);
  readonly unit: Unit = this.route.parent.snapshot.data.unit;

  // The task list keeps this selection in sync with the task abbreviation in the URL.
  readonly selectedTaskDefinition$: BehaviorSubject<TaskDefinition | null> = new BehaviorSubject(
    null,
  );
  readonly selectedTaskDef = toSignal(this.selectedTaskDefinition$, {requireSync: true});
  readonly selectedTab = linkedSignal({source: this.selectedTaskDef, computation: () => 0});
}
