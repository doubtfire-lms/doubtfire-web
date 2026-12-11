import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatListModule} from '@angular/material/list';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {catchError, finalize, map, of} from 'rxjs';
import {LearningModule, ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {LearningModuleService} from 'src/app/api/services/learning-module.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {FTaskBadgeComponent} from 'src/app/common/task-badge/task-badge.component';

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
    MatListModule,
    MatProgressSpinnerModule,
    FTaskBadgeComponent,
  ],
})
export class AddModuleTaskDialogComponent {
  private readonly unit = inject<Unit>(MAT_DIALOG_DATA);
  private readonly taskDefinitionService = inject(TaskDefinitionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog =
    inject<MatDialogRef<AddModuleTaskDialogComponent, TaskDefinition[]>>(MatDialogRef);
  readonly addedTaskIds = new Set(
    this.unit.taskDefinitions.map((task) => task.moduleTaskDefinitionId),
  );
  readonly saving = signal(false);
  readonly importError = signal<string | null>(null);
  readonly catalog = toSignal(
    inject(LearningModuleService)
      .query()
      .pipe(
        map((modules): Catalog => ({state: 'ready', modules})),
        catchError(() => of<Catalog>({state: 'error'})),
      ),
    {initialValue: {state: 'loading'} as Catalog},
  );

  private readonly manuallySelected = signal(new Map<number, ModuleTaskDefinition>());

  private readonly definitions = computed(() => {
    const catalog = this.catalog();
    const modules = catalog.state === 'ready' ? catalog.modules : [];
    return new Map(
      modules.flatMap((module) => module.taskDefinitions.map((task) => [task.id, task] as const)),
    );
  });

  readonly selection = computed(() => {
    const tasks = new Map(this.manuallySelected());
    const requiredTaskIds: Set<number> = new Set();
    const definitions = this.definitions();

    for (const task of this.manuallySelected().values()) {
      for (const id of this.prerequisiteIds(task, definitions)) {
        const prerequisite = definitions.get(id);
        if (!prerequisite || this.addedTaskIds.has(id)) {
          continue;
        }
        tasks.set(id, prerequisite);
        requiredTaskIds.add(id);
      }
    }

    return {tasks, requiredTaskIds};
  });

  selectedModule: LearningModule | null = null;
  moduleFilter = '';
  taskFilter = '';

  get visibleModules(): readonly LearningModule[] {
    const catalog = this.catalog();
    if (catalog.state !== 'ready') {
      return [];
    }

    const filter = this.moduleFilter.trim().toLowerCase();
    return catalog.modules.filter(
      (module) =>
        module.name.toLowerCase().includes(filter) ||
        this.moduleAbbreviation(module).toLowerCase().includes(filter),
    );
  }

  get visibleTasks(): readonly ModuleTaskDefinition[] {
    const filter = this.taskFilter.trim().toLowerCase();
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
    this.taskFilter = '';
  }

  moduleAbbreviation(module: LearningModule): string {
    const words = module.name.trim().split(/\s+/);
    return (
      words.length === 1
        ? words[0].slice(0, 3)
        : words
            .slice(0, 4)
            .map((word) => word.charAt(0))
            .join('')
    ).toUpperCase();
  }

  toggleTask(task: ModuleTaskDefinition, checked: boolean): void {
    this.manuallySelected.update((current) => {
      const selected = new Map(current);
      if (checked) {
        selected.set(task.id, task);
      } else {
        selected.delete(task.id);
      }
      return selected;
    });
  }

  prerequisiteCodes(task: ModuleTaskDefinition): string {
    const definitions = this.definitions();
    return task.prerequisite_ids
      .map((id) => definitions.get(id)?.abbreviation)
      .filter(Boolean)
      .join(', ');
  }

  addTasks(): void {
    if (this.saving() || !this.manuallySelected().size) {
      return;
    }

    this.saving.set(true);
    this.importError.set(null);
    this.dialog.disableClose = true;
    this.taskDefinitionService
      .placeModuleTasks(this.unit, [...this.manuallySelected().keys()])
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.saving.set(false);
          this.dialog.disableClose = false;
        }),
      )
      .subscribe({
        next: (placements) => {
          this.dialog.close(
            placements.filter(
              (placement) => !this.addedTaskIds.has(placement.moduleTaskDefinitionId),
            ),
          );
        },
        error: (error: unknown) => {
          this.importError.set(typeof error === 'string' ? error : 'Could not add module tasks.');
        },
      });
  }

  private prerequisiteIds(
    task: ModuleTaskDefinition,
    definitions: ReadonlyMap<number, ModuleTaskDefinition>,
  ): ReadonlySet<number> {
    const required: Set<number> = new Set();
    const pending = [...task.prerequisite_ids];
    while (pending.length) {
      const id = pending.pop();
      if (id === task.id || required.has(id)) {
        continue;
      }
      required.add(id);
      definitions
        .get(id)
        ?.prerequisite_ids.forEach((prerequisiteId) => pending.push(prerequisiteId));
    }
    return required;
  }
}
