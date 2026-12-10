import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {catchError, map, of} from 'rxjs';
import {LearningModule, ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {LearningModuleService} from 'src/app/api/services/learning-module.service';

export interface ModuleTaskDraftSelection {
  definition: ModuleTaskDefinition;
  prerequisiteIds: ReadonlySet<number>;
}

export interface AddModuleTaskDialogData {
  addedTaskIds: ReadonlySet<number>;
  draftTaskIds: ReadonlySet<number>;
}

type Catalog = {state: 'loading'} | {state: 'error'} | {state: 'ready'; modules: LearningModule[]};

@Component({
  selector: 'f-add-module-task-dialog',
  templateUrl: 'add-module-task-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
})
export class AddModuleTaskDialogComponent {
  readonly data = inject<AddModuleTaskDialogData>(MAT_DIALOG_DATA);
  private readonly dialog =
    inject<MatDialogRef<AddModuleTaskDialogComponent, ModuleTaskDraftSelection[]>>(MatDialogRef);
  readonly catalog = toSignal(
    inject(LearningModuleService)
      .query()
      .pipe(
        map((modules): Catalog => ({state: 'ready', modules})),
        catchError(() => of<Catalog>({state: 'error'})),
      ),
    {initialValue: {state: 'loading'} as Catalog},
  );

  readonly selectedTasks: Map<number, ModuleTaskDefinition> = new Map();
  selectedModule: LearningModule | null = null;
  filter = '';

  get visibleTasks(): readonly ModuleTaskDefinition[] {
    const filter = this.filter.trim().toLowerCase();
    return (this.selectedModule?.taskDefinitions ?? [])
      .filter((task) => `${task.abbreviation} ${task.name}`.toLowerCase().includes(filter))
      .sort((a, b) =>
        (a.abbreviation ?? '').localeCompare(b.abbreviation ?? '', undefined, {
          numeric: true,
          sensitivity: 'base',
        }),
      );
  }

  selectModule(module: LearningModule): void {
    this.selectedModule = module;
    this.filter = '';
  }

  toggleTask(task: ModuleTaskDefinition, checked: boolean): void {
    if (checked) {
      this.selectedTasks.set(task.id, task);
    } else {
      this.selectedTasks.delete(task.id);
    }
  }

  addDrafts(): void {
    const catalog = this.catalog();
    if (catalog.state !== 'ready' || !this.selectedTasks.size) {
      return;
    }

    const definitions = new Map(
      catalog.modules.flatMap((module) =>
        module.taskDefinitions.map((task) => [task.id, task] as const),
      ),
    );
    this.dialog.close(
      [...this.selectedTasks.values()].map((definition) => ({
        definition,
        prerequisiteIds: this.prerequisiteIds(definition, definitions),
      })),
    );
  }

  private prerequisiteIds(
    task: ModuleTaskDefinition,
    definitions: ReadonlyMap<number, ModuleTaskDefinition>,
  ): ReadonlySet<number> {
    const required: Set<number> = new Set();
    const pending = [...task.prerequisiteIds];
    while (pending.length) {
      const id = pending.pop();
      if (id === task.id || required.has(id)) {
        continue;
      }
      required.add(id);
      definitions
        .get(id)
        ?.prerequisiteIds.forEach((prerequisiteId) => pending.push(prerequisiteId));
    }
    return required;
  }
}
