import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router} from '@angular/router';
import {BehaviorSubject} from 'rxjs';
import {TaskDefinition, Unit} from 'src/app/api/models/doubtfire-model';

@Component({
  selector: 'f-task-viewer-state',
  templateUrl: './task-viewer-state.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskViewerStateComponent {
  readonly unit: Unit = inject(ActivatedRoute).parent.snapshot.data.unit;

  // The task list keeps this selection in sync with the task abbreviation in the URL.
  readonly selectedTaskDefinition$: BehaviorSubject<TaskDefinition | null> = new BehaviorSubject(
    null,
  );
  readonly selectedTaskDef = toSignal(this.selectedTaskDefinition$, {requireSync: true});

  // Going back through the task list on mobile creates a new viewer for each route.
  readonly selectedTab = signal(
    inject(Router).currentNavigation()?.extras.state?.['taskSheet'] ? 1 : 0,
  );
  readonly navigationState = computed(() => ({taskSheet: this.selectedTab() === 1}));
}
