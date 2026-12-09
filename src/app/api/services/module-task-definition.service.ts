import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import {
  LearningModule,
  ModuleTaskDefinition,
  ModuleTaskPrerequisite,
  ModuleUploadRequirement,
} from 'src/app/api/models/learning-module';
import {Unit} from 'src/app/api/models/unit';
import API_URL from 'src/app/config/constants/apiUrl';
import {
  ModuleDiscussionPromptService,
  ModuleOverseerStepService,
} from './module-task-detail.service';
import {ModuleTaskPrerequisiteService} from './module-task-prerequisite.service';

export interface ModuleTaskPlacementSettings {
  target_grade: number;
  weighting: number;
  start_date: string;
  target_date: string;
  due_date: string;
}

@Injectable()
export class ModuleTaskDefinitionService extends CachedEntityService<ModuleTaskDefinition> {
  protected readonly endpointFormat = 'admin/module_task_definitions/:id:';
  public static readonly createEndpoint =
    'admin/learning_modules/:learningModuleId:/task_definitions';

  constructor(
    private http: HttpClient,
    private prerequisiteService: ModuleTaskPrerequisiteService,
    private overseerStepService: ModuleOverseerStepService,
    private discussionPromptService: ModuleDiscussionPromptService,
  ) {
    super(http, API_URL);
    this.mapping.addKeys(
      'id',
      'learningModuleId',
      'name',
      'abbreviation',
      'description',
      {
        keys: 'uploadRequirements',
        toEntityOp: (data: object, key: string, definition: ModuleTaskDefinition) => {
          const requirements = data[key] as ModuleUploadRequirement[];
          definition.uploadRequirements = requirements.map((requirement) => ({...requirement}));
        },
      },
      'maxQualityPts',
      'requiresDiscussion',
      'staffManagedTask',
      'restrictStatusUpdates',
      'assessmentEnabled',
      'scormEnabled',
      'scormAllowReview',
      'scormBypassTest',
      'scormTimeDelayEnabled',
      'scormAttemptLimit',
      'assessInPortfolioOnly',
      'overseerImageId',
      'plagiarismWarnPct',
      'similarityLanguage',
      'useResourcesForJplagBaseCode',
      'lockAssessmentsToTutorialStream',
      'hasTaskSheet',
      'hasTaskResources',
      'hasAssessmentResources',
      'hasScormData',
      {
        keys: 'prerequisites',
        toEntityOp: (data: object, key: string, definition: ModuleTaskDefinition) => {
          definition.prerequisitesCache.clear();
          (data[key] as object[] | undefined)?.forEach((prerequisite) => {
            const entity = this.prerequisiteService.buildInstance(prerequisite);
            definition.prerequisitesCache.add(entity);
          });
        },
      },
      {
        keys: 'overseerSteps',
        toEntityOp: (data: object, _key: string, definition: ModuleTaskDefinition) => {
          definition.overseerStepsCache.clear();
          (data['overseer_steps'] as object[] | undefined)?.forEach((step) => {
            definition.overseerStepsCache.add(this.overseerStepService.buildInstance(step));
          });
        },
      },
      {
        keys: 'discussionPrompts',
        toEntityOp: (data: object, _key: string, definition: ModuleTaskDefinition) => {
          definition.discussionPromptsCache.clear();
          (data['discussion_prompts'] as object[] | undefined)?.forEach((prompt) => {
            definition.discussionPromptsCache.add(
              this.discussionPromptService.buildInstance(prompt),
            );
          });
        },
      },
    );
    this.mapping.mapAllKeysToJsonExcept(
      'id',
      'learningModuleId',
      'hasTaskSheet',
      'hasTaskResources',
      'hasAssessmentResources',
      'hasScormData',
      'prerequisites',
      'overseerSteps',
      'discussionPrompts',
    );
  }

  public createInstanceFrom(_json: object, learningModule?: LearningModule): ModuleTaskDefinition {
    return new ModuleTaskDefinition(learningModule);
  }

  public replacePrerequisites(
    definition: ModuleTaskDefinition,
    prerequisites: ModuleTaskPrerequisite[],
  ): Observable<ModuleTaskPrerequisite[]> {
    return this.http
      .put<{prerequisites: object[]}>(
        `${API_URL}/admin/module_task_definitions/${definition.id}/prerequisites`,
        {
          prerequisites: prerequisites.map((item) => ({
            prerequisite_id: item.prerequisiteId,
            required_state: item.requiredState,
          })),
        },
      )
      .pipe(
        map(({prerequisites}) =>
          prerequisites.map((row) => this.prerequisiteService.buildInstance(row)),
        ),
      );
  }

  public uploadFile(
    definition: ModuleTaskDefinition,
    kind:
      'task_sheet' | 'task_resources' | 'assessment_resources' | 'assessment_script' | 'scorm_data',
    file: File,
  ): Observable<ModuleTaskDefinition> {
    const form = new FormData();
    form.append('file', file);
    return this.http
      .post<object>(`${API_URL}/admin/module_task_definitions/${definition.id}/files/${kind}`, form)
      .pipe(map((data) => this.buildInstance(data)));
  }

  public placeInUnit(
    definition: ModuleTaskDefinition,
    unit: Unit,
    settings: ModuleTaskPlacementSettings,
  ): Observable<object> {
    return this.http.post<object>(
      `${API_URL}/units/${unit.id}/module_task_definitions/${definition.id}`,
      settings,
    );
  }
}
