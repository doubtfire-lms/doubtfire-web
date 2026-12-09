import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Injector,
  OnInit,
  ViewChild,
  afterNextRender,
} from '@angular/core';
import {Observable, concatMap, finalize, of, tap} from 'rxjs';
import {
  LearningModule,
  ModuleTaskDefinition,
  ModuleTaskPrerequisite,
} from 'src/app/api/models/learning-module';
import {ModuleDiscussionPrompt, ModuleOverseerStep} from 'src/app/api/models/module-task-detail';
import {OverseerImage} from 'src/app/api/models/overseer/overseer-image';
import {LearningModuleService} from 'src/app/api/services/learning-module.service';
import {
  ModuleTaskDefinitionService,
  ModuleTaskFileKind,
} from 'src/app/api/services/module-task-definition.service';
import {
  ModuleDiscussionPromptService,
  ModuleOverseerStepService,
} from 'src/app/api/services/module-task-detail.service';
import {OverseerImageService} from 'src/app/api/services/overseer-image.service';
import {AlertService} from 'src/app/common/services/alert.service';

interface ModuleTaskDraft {
  prerequisites: ModuleTaskPrerequisite[];
  overseerSteps: ModuleOverseerStep[];
  discussionPrompts: ModuleDiscussionPrompt[];
}

@Component({
  selector: 'f-learning-module-editor',
  templateUrl: 'learning-module-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class LearningModuleEditorComponent implements OnInit {
  @ViewChild('taskWorkspace') private taskWorkspace?: ElementRef<HTMLElement>;

  showNewModuleForm = false;
  showModuleDetails = false;
  creatingModule = false;
  loadingModules = true;
  savingTask: ModuleTaskDefinition | null = null;
  isTaskListCollapsed = false;
  filter = '';
  modules: LearningModule[] = [];
  selectedModule: LearningModule | null = null;
  selectedTask: ModuleTaskDefinition | null = null;
  newModuleName = '';
  prerequisiteId: number | null = null;
  prerequisiteState: 'submitted' | 'complete' = 'complete';
  images: Observable<OverseerImage[]>;

  private readonly drafts: Map<ModuleTaskDefinition, ModuleTaskDraft> = new Map();

  constructor(
    private learningModuleService: LearningModuleService,
    private moduleTaskDefinitionService: ModuleTaskDefinitionService,
    private moduleOverseerStepService: ModuleOverseerStepService,
    private moduleDiscussionPromptService: ModuleDiscussionPromptService,
    private overseerImageService: OverseerImageService,
    private alerts: AlertService,
    private changeDetector: ChangeDetectorRef,
    private injector: Injector,
  ) {}

  ngOnInit(): void {
    this.images = this.overseerImageService.query();
    this.learningModuleService
      .query()
      .pipe(
        finalize(() => {
          this.loadingModules = false;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: (modules) => {
          this.modules = modules;
          this.selectModule(modules[0] ?? null);
        },
        error: (error) => this.alerts.error(`Could not load learning modules: ${error}`),
      });
  }

  get filteredTasks(): ModuleTaskDefinition[] {
    const term = this.filter.trim().toLowerCase();
    return (this.selectedModule?.taskDefinitions ?? []).filter((task) =>
      `${task.abbreviation} ${task.name}`.toLowerCase().includes(term),
    );
  }

  get selectedDraft(): ModuleTaskDraft | undefined {
    return this.selectedTask ? this.drafts.get(this.selectedTask) : undefined;
  }

  selectModule(module: LearningModule | null): void {
    this.selectedModule = module;
    this.showModuleDetails = false;
    this.filter = '';
    this.selectTask(module?.taskDefinitions[0] ?? null);
  }

  selectTask(task: ModuleTaskDefinition | null, revealEditor = false): void {
    if (task && !this.drafts.has(task)) {
      this.drafts.set(task, {
        prerequisites: [...task.prerequisites],
        overseerSteps: task.overseerSteps.map((step) =>
          Object.assign(new ModuleOverseerStep(), step),
        ),
        discussionPrompts: task.discussionPrompts.map((prompt) =>
          Object.assign(new ModuleDiscussionPrompt(), prompt),
        ),
      });
    }

    this.selectedTask = task;
    this.prerequisiteId = null;
    this.changeDetector.markForCheck();
    if (revealEditor) {
      afterNextRender(
        () => {
          if (this.selectedTask !== task) {
            return;
          }
          const editor = this.taskWorkspace?.nativeElement;
          if (
            editor &&
            (editor.getBoundingClientRect().top < 0 ||
              editor.getBoundingClientRect().top > window.innerHeight - 120)
          ) {
            editor.scrollIntoView({block: 'start'});
          }
        },
        {injector: this.injector},
      );
    }
  }

  addModule(): void {
    const name = this.newModuleName.trim();
    if (!name || this.creatingModule) {
      return;
    }

    this.creatingModule = true;
    const module = new LearningModule();
    module.name = name;
    module.description = '';
    this.learningModuleService
      .create({}, {entity: module, endpointFormat: LearningModuleService.adminEndpoint})
      .pipe(
        finalize(() => {
          this.creatingModule = false;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: (createdModule) => {
          this.modules = [...this.modules, createdModule];
          this.selectModule(createdModule);
          this.newModuleName = '';
          this.showNewModuleForm = false;
        },
        error: (error) => this.alerts.error(`Could not create learning module: ${error}`),
      });
  }

  saveModule(): void {
    const module = this.selectedModule;
    if (!module) {
      return;
    }

    this.learningModuleService
      .update(
        {id: module.id},
        {entity: module, endpointFormat: LearningModuleService.adminEndpoint},
      )
      .subscribe({
        next: () => {
          this.changeDetector.markForCheck();
          this.alerts.success('Module saved');
        },
        error: (error) => this.alerts.error(`Could not save module: ${error}`),
      });
  }

  addTask(): void {
    const module = this.selectedModule;
    if (!module) {
      return;
    }

    const existingDraft = [...this.drafts.keys()].find(
      (task) => !task.id && task.learningModule === module,
    );
    if (existingDraft) {
      this.selectTask(existingDraft, true);
      return;
    }

    const tasks = module.taskDefinitions;
    let number = tasks.length + 1;
    while (
      tasks.some(
        (task) =>
          task.abbreviation.toLowerCase() === `m${number}` ||
          task.name.toLowerCase() === `task m${number}`,
      )
    ) {
      number++;
    }

    const task = new ModuleTaskDefinition(module);
    task.abbreviation = `M${number}`;
    task.name = `Task ${task.abbreviation}`;
    task.description = 'New Description';
    this.filter = '';
    this.selectTask(task, true);
  }

  saveTask(): void {
    const task = this.selectedTask;
    const module = task?.learningModule;
    const draft = this.selectedDraft;
    if (!task || !module || !draft || this.savingTask) {
      return;
    }
    if (!task.name.trim() || !task.abbreviation.trim()) {
      this.alerts.error('Enter a name and abbreviation before saving the task.');
      return;
    }

    const prerequisitesChanged =
      JSON.stringify(draft.prerequisites) !== JSON.stringify(task.prerequisites);
    const promptsChanged =
      JSON.stringify(draft.discussionPrompts) !== JSON.stringify(task.discussionPrompts);
    const stepsChanged = JSON.stringify(draft.overseerSteps) !== JSON.stringify(task.overseerSteps);
    const options = {entity: task, cache: module.taskDefinitionsCache, constructorParams: module};
    const definition = task.id
      ? this.moduleTaskDefinitionService.update({id: task.id}, options)
      : this.moduleTaskDefinitionService.create(
          {learningModuleId: module.id},
          {...options, endpointFormat: ModuleTaskDefinitionService.createEndpoint},
        );

    this.savingTask = task;
    definition
      .pipe(
        concatMap(() =>
          prerequisitesChanged
            ? this.moduleTaskDefinitionService.replacePrerequisites(task, draft.prerequisites).pipe(
                tap((items) => {
                  task.prerequisitesCache.clear();
                  items.forEach((item) => task.prerequisitesCache.add(item));
                  draft.prerequisites = [...items];
                }),
              )
            : of(null),
        ),
        concatMap(() =>
          promptsChanged
            ? this.moduleDiscussionPromptService.replace(task, draft.discussionPrompts).pipe(
                tap((items) => {
                  task.discussionPromptsCache.clear();
                  items.forEach((item) => task.discussionPromptsCache.add(item));
                  draft.discussionPrompts = items.map((item) =>
                    Object.assign(new ModuleDiscussionPrompt(), item),
                  );
                }),
              )
            : of(null),
        ),
        concatMap(() =>
          stepsChanged
            ? this.moduleOverseerStepService.replace(task, draft.overseerSteps).pipe(
                tap((items) => {
                  task.overseerStepsCache.clear();
                  items.forEach((item) => task.overseerStepsCache.add(item));
                  draft.overseerSteps = items.map((item) =>
                    Object.assign(new ModuleOverseerStep(), item),
                  );
                }),
              )
            : of(null),
        ),
        finalize(() => {
          this.savingTask = null;
          this.changeDetector.markForCheck();
        }),
      )
      .subscribe({
        next: () => this.alerts.success('Task Saved'),
        error: (error) => this.alerts.error(`Could not save module task: ${error}`),
      });
  }

  get availablePrerequisites(): ModuleTaskDefinition[] {
    return this.modules
      .flatMap((module) => module.taskDefinitions)
      .filter(
        (task) =>
          task !== this.selectedTask &&
          !this.selectedDraft?.prerequisites.some((item) => item.prerequisiteId === task.id),
      );
  }

  addPrerequisite(draft: ModuleTaskDraft): void {
    if (!this.prerequisiteId) {
      return;
    }
    const prerequisite = new ModuleTaskPrerequisite();
    prerequisite.prerequisiteId = this.prerequisiteId;
    prerequisite.requiredState = this.prerequisiteState;
    draft.prerequisites.push(prerequisite);
    this.prerequisiteId = null;
  }

  taskName(id: number): string {
    return (
      this.modules.flatMap((module) => module.taskDefinitions).find((task) => task.id === id)
        ?.name ?? `${id}`
    );
  }

  addDiscussionPrompt(draft: ModuleTaskDraft): void {
    const prompt = new ModuleDiscussionPrompt();
    prompt.content = '';
    draft.discussionPrompts.push(prompt);
  }

  addOverseerStep(draft: ModuleTaskDraft): void {
    const step = new ModuleOverseerStep();
    step.name = '';
    step.displayName = '';
    step.sortOrder = draft.overseerSteps.length;
    draft.overseerSteps.push(step);
  }

  uploadAssessmentFile(task: ModuleTaskDefinition, kind: ModuleTaskFileKind, files: File[]): void {
    const file = files[0];
    if (!task.id || !file) {
      return;
    }
    this.moduleTaskDefinitionService.uploadFile(task, kind, file).subscribe({
      next: () => {
        this.changeDetector.markForCheck();
        this.alerts.success('Shared file uploaded');
      },
      error: (error) => this.alerts.error(`Could not upload file: ${error}`),
    });
  }
}
