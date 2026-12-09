import {Entity, EntityCache} from 'ngx-entity-service';
import {ModuleDiscussionPrompt, ModuleOverseerStep} from './module-task-detail';
import {UploadRequirement} from './task-definition';

export class ModuleTaskPrerequisite extends Entity {
  id: number;
  moduleTaskDefinitionId: number;
  prerequisiteId: number;
  requiredState: 'submitted' | 'complete';
}

export class ModuleTaskDefinition extends Entity {
  id: number;
  learningModuleId: number;
  learningModule?: LearningModule;
  name: string;
  abbreviation: string;
  description: string;
  uploadRequirements: UploadRequirement[] = [];
  maxQualityPts = 0;
  requiresDiscussion = false;
  staffManagedTask = false;
  restrictStatusUpdates = false;
  assessmentEnabled = false;
  scormEnabled = false;
  scormAllowReview = false;
  scormBypassTest = false;
  scormTimeDelayEnabled = false;
  scormAttemptLimit = 0;
  assessInPortfolioOnly = false;
  overseerImageId?: number;
  plagiarismWarnPct = 50;
  similarityLanguage?: string;
  useResourcesForJplagBaseCode = false;
  lockAssessmentsToTutorialStream = false;
  hasTaskSheet = false;
  hasTaskResources = false;
  hasAssessmentResources = false;
  hasScormData = false;
  readonly prerequisitesCache: EntityCache<ModuleTaskPrerequisite> = new EntityCache();
  readonly overseerStepsCache: EntityCache<ModuleOverseerStep> = new EntityCache();
  readonly discussionPromptsCache: EntityCache<ModuleDiscussionPrompt> = new EntityCache();

  constructor(learningModule?: LearningModule) {
    super();
    this.learningModule = learningModule;
  }

  get prerequisites(): readonly ModuleTaskPrerequisite[] {
    return this.prerequisitesCache.currentValues;
  }

  get needsJplag(): boolean {
    return this.uploadRequirements.some(
      (requirement) => requirement.type === 'code' && requirement.tiiCheck,
    );
  }

  get overseerSteps(): readonly ModuleOverseerStep[] {
    return this.overseerStepsCache.currentValues;
  }

  get discussionPrompts(): readonly ModuleDiscussionPrompt[] {
    return this.discussionPromptsCache.currentValues;
  }
}

export class LearningModule extends Entity {
  id: number;
  name: string;
  description: string;
  readonly taskDefinitionsCache: EntityCache<ModuleTaskDefinition> = new EntityCache();

  get taskDefinitions(): readonly ModuleTaskDefinition[] {
    return this.taskDefinitionsCache.currentValues;
  }
}
