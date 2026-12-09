import {Component, HostListener, OnInit} from '@angular/core';
import {Observable} from 'rxjs';
import {
  LearningModule,
  ModuleTaskDefinition,
  ModuleTaskPrerequisite,
} from 'src/app/api/models/learning-module';
import {ModuleDiscussionPrompt, ModuleOverseerStep} from 'src/app/api/models/module-task-detail';
import {OverseerImage} from 'src/app/api/models/overseer/overseer-image';
import {LearningModuleService} from 'src/app/api/services/learning-module.service';
import {ModuleTaskDefinitionService} from 'src/app/api/services/module-task-definition.service';
import {
  ModuleDiscussionPromptService,
  ModuleOverseerStepService,
} from 'src/app/api/services/module-task-detail.service';
import {OverseerImageService} from 'src/app/api/services/overseer-image.service';
import {AlertService} from 'src/app/common/services/alert.service';

@Component({
  selector: 'f-learning-module-editor',
  templateUrl: 'learning-module-editor.component.html',
  standalone: false,
})
export class LearningModuleEditorComponent implements OnInit {
  readonly taskSections = [
    {id: 'module-task-details', label: 'Task Details'},
    {id: 'module-task-uploads', label: 'Upload Requirements'},
    {id: 'module-task-resources', label: 'Task Resources'},
    {id: 'module-task-prerequisites', label: 'Prerequisites'},
    {id: 'module-task-discussion', label: 'Discussion Prompts'},
    {id: 'module-task-overseer', label: 'Overseer'},
    {id: 'module-task-scorm', label: 'SCORM Test'},
    {id: 'module-task-options', label: 'Optional Settings'},
  ];
  activeSectionId = this.taskSections[0].id;
  showNewModuleForm = false;
  showModuleDetails = false;
  showNewTaskForm = false;
  modules: LearningModule[] = [];
  selectedModule: LearningModule | null = null;
  selectedTask: ModuleTaskDefinition | null = null;
  newModuleName = '';
  newTaskName = '';
  newTaskAbbreviation = '';
  prerequisiteId: number | null = null;
  prerequisiteState: 'submitted' | 'complete' = 'complete';
  overseerSteps: ModuleOverseerStep[] = [];
  discussionPrompts: ModuleDiscussionPrompt[] = [];
  images: Observable<OverseerImage[]>;

  constructor(
    private learningModuleService: LearningModuleService,
    private moduleTaskDefinitionService: ModuleTaskDefinitionService,
    private moduleOverseerStepService: ModuleOverseerStepService,
    private moduleDiscussionPromptService: ModuleDiscussionPromptService,
    private overseerImageService: OverseerImageService,
    private alerts: AlertService,
  ) {}

  ngOnInit(): void {
    this.images = this.overseerImageService.query();
    this.refresh();
  }

  refresh(): void {
    const moduleId = this.selectedModule?.id;
    const taskId = this.selectedTask?.id;
    this.learningModuleService.query().subscribe({
      next: (modules) => {
        this.modules = modules;
        this.selectedModule =
          modules.find((module) => module.id === moduleId) ?? modules[0] ?? null;
        this.selectTask(
          this.selectedModule?.taskDefinitions.find((task) => task.id === taskId) ??
            this.selectedModule?.taskDefinitions[0] ??
            null,
        );
      },
      error: (error) => this.alerts.error(`Could not load learning modules: ${error}`),
    });
  }

  selectModule(module: LearningModule): void {
    this.selectedModule = module;
    this.showModuleDetails = false;
    this.showNewTaskForm = false;
    this.selectTask(module.taskDefinitions[0] ?? null);
  }

  scrollToSection(id: string): void {
    this.activeSectionId = id;
    document.getElementById(id)?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }

  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (!this.selectedTask) {
      return;
    }
    this.activeSectionId = this.taskSections[0].id;
    for (const section of this.taskSections) {
      const element = document.getElementById(section.id);
      if (element && element.getBoundingClientRect().top <= 125) {
        this.activeSectionId = section.id;
      }
    }
  }

  selectTask(task: ModuleTaskDefinition | null, scrollToTop = false): void {
    this.selectedTask = task;
    this.activeSectionId = this.taskSections[0].id;
    this.overseerSteps = [...(task?.overseerSteps ?? [])];
    this.discussionPrompts = [...(task?.discussionPrompts ?? [])];
    if (scrollToTop) {
      requestAnimationFrame(() =>
        document.getElementById('module-task-head')?.scrollIntoView({block: 'start'}),
      );
    }
  }

  addOverseerStep(): void {
    const step = new ModuleOverseerStep();
    step.name = '';
    step.displayName = '';
    step.sortOrder = this.overseerSteps.length;
    this.overseerSteps.push(step);
  }

  removeOverseerStep(index: number): void {
    this.overseerSteps.splice(index, 1);
  }

  saveOverseerSteps(): void {
    const task = this.selectedTask;
    if (!task) {
      return;
    }
    this.moduleOverseerStepService.replace(task, this.overseerSteps).subscribe({
      next: (steps) => {
        task.overseerStepsCache.clear();
        steps.forEach((step) => task.overseerStepsCache.add(step));
        this.alerts.success('Shared Overseer steps saved');
      },
      error: (error) => this.alerts.error(`Could not save Overseer steps: ${error}`),
    });
  }

  addDiscussionPrompt(): void {
    const prompt = new ModuleDiscussionPrompt();
    prompt.content = '';
    this.discussionPrompts.push(prompt);
  }

  removeDiscussionPrompt(index: number): void {
    this.discussionPrompts.splice(index, 1);
  }

  saveDiscussionPrompts(): void {
    const task = this.selectedTask;
    if (!task) {
      return;
    }
    this.moduleDiscussionPromptService.replace(task, this.discussionPrompts).subscribe({
      next: (prompts) => {
        task.discussionPromptsCache.clear();
        prompts.forEach((prompt) => task.discussionPromptsCache.add(prompt));
        this.alerts.success('Shared discussion prompts saved');
      },
      error: (error) => this.alerts.error(`Could not save discussion prompts: ${error}`),
    });
  }

  addUploadRequirement(): void {
    this.selectedTask?.uploadRequirements.push({
      key: `file${this.selectedTask.uploadRequirements.length}`,
      name: '',
      type: 'document',
      submission_history: false,
    });
  }

  removeUploadRequirement(index: number): void {
    if (!this.selectedTask) {
      return;
    }
    this.selectedTask.uploadRequirements.splice(index, 1);
    this.selectedTask.uploadRequirements.forEach((requirement, position) => {
      requirement.key = `file${position}`;
    });
  }

  addModule(): void {
    const name = this.newModuleName.trim();
    if (!name) {
      return;
    }
    const module = new LearningModule();
    module.name = name;
    module.description = '';
    this.learningModuleService
      .create({}, {entity: module, endpointFormat: LearningModuleService.adminEndpoint})
      .subscribe({
        next: (createdModule) => {
          this.selectedModule = createdModule;
          this.selectedTask = null;
          this.newModuleName = '';
          this.showNewModuleForm = false;
          this.refresh();
        },
        error: (error) => this.alerts.error(`Could not create learning module: ${error}`),
      });
  }

  saveModule(): void {
    if (!this.selectedModule) {
      return;
    }
    this.learningModuleService
      .update(
        {id: this.selectedModule.id},
        {entity: this.selectedModule, endpointFormat: LearningModuleService.adminEndpoint},
      )
      .subscribe({
        next: () => this.alerts.success('Module saved'),
        error: (error) => this.alerts.error(`Could not save module: ${error}`),
      });
  }

  addTask(): void {
    if (!this.selectedModule || !this.newTaskName.trim() || !this.newTaskAbbreviation.trim()) {
      return;
    }
    const task = new ModuleTaskDefinition(this.selectedModule);
    task.name = this.newTaskName.trim();
    task.abbreviation = this.newTaskAbbreviation.trim();
    task.description = '';
    this.moduleTaskDefinitionService
      .create(
        {learningModuleId: this.selectedModule.id},
        {
          entity: task,
          cache: this.selectedModule.taskDefinitionsCache,
          constructorParams: this.selectedModule,
          endpointFormat: ModuleTaskDefinitionService.createEndpoint,
        },
      )
      .subscribe({
        next: (createdTask) => {
          this.selectedTask = createdTask;
          this.newTaskName = '';
          this.newTaskAbbreviation = '';
          this.showNewTaskForm = false;
          this.refresh();
        },
        error: (error) => this.alerts.error(`Could not add module task: ${error}`),
      });
  }

  saveTask(): void {
    if (!this.selectedTask) {
      return;
    }
    this.moduleTaskDefinitionService
      .update({id: this.selectedTask.id}, {entity: this.selectedTask})
      .subscribe({
        next: () => {
          this.alerts.success('Module task saved');
        },
        error: (error) => this.alerts.error(`Could not save module task: ${error}`),
      });
  }

  get availablePrerequisites(): ModuleTaskDefinition[] {
    if (!this.selectedTask) {
      return [];
    }
    return this.modules
      .flatMap((module) => module.taskDefinitions)
      .filter(
        (task) =>
          task.id !== this.selectedTask?.id &&
          !this.selectedTask?.prerequisites.some(
            (prerequisite) => prerequisite.prerequisiteId === task.id,
          ),
      );
  }

  addPrerequisite(): void {
    if (!this.selectedTask || !this.prerequisiteId) {
      return;
    }
    const prerequisite = new ModuleTaskPrerequisite();
    prerequisite.prerequisiteId = this.prerequisiteId;
    prerequisite.requiredState = this.prerequisiteState;
    this.savePrerequisites([...this.selectedTask.prerequisites, prerequisite]);
  }

  removePrerequisite(prerequisite: ModuleTaskPrerequisite): void {
    if (!this.selectedTask) {
      return;
    }
    this.savePrerequisites(
      this.selectedTask.prerequisites.filter(
        (item) => item.prerequisiteId !== prerequisite.prerequisiteId,
      ),
    );
  }

  taskName(id: number): string {
    return (
      this.modules.flatMap((module) => module.taskDefinitions).find((task) => task.id === id)
        ?.name ?? `${id}`
    );
  }

  uploadFile(
    kind:
      'task_sheet' | 'task_resources' | 'assessment_resources' | 'assessment_script' | 'scorm_data',
    files: File[],
  ): void {
    const file = files[0];
    const task = this.selectedTask;
    if (!task || !file) {
      return;
    }
    const fileFlag = {
      task_sheet: 'hasTaskSheet',
      task_resources: 'hasTaskResources',
      assessment_resources: 'hasAssessmentResources',
      assessment_script: null,
      scorm_data: 'hasScormData',
    } as const;
    this.moduleTaskDefinitionService.uploadFile(task, kind, file).subscribe({
      next: (savedTask) => {
        const flag = fileFlag[kind];
        if (flag) {
          task[flag] = savedTask[flag];
        }
        this.alerts.success('Shared file uploaded');
      },
      error: (error) => this.alerts.error(`Could not upload file: ${error}`),
    });
  }

  private savePrerequisites(prerequisites: ModuleTaskPrerequisite[]): void {
    const task = this.selectedTask;
    if (!task) {
      return;
    }
    this.moduleTaskDefinitionService.replacePrerequisites(task, prerequisites).subscribe({
      next: (savedPrerequisites) => {
        task.prerequisitesCache.clear();
        savedPrerequisites.forEach((prerequisite) => task.prerequisitesCache.add(prerequisite));
        if (this.selectedTask === task) {
          this.prerequisiteId = null;
        }
      },
      error: (error) => this.alerts.error(`Could not update prerequisites: ${error}`),
    });
  }
}
