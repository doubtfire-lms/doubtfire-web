import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map, of} from 'rxjs';
import {
  LearningOutcomeService,
  TaskDefinition,
  TaskStatusEnum,
  Unit,
} from 'src/app/api/models/doubtfire-model';
import {AppInjector} from 'src/app/app-injector';
import API_URL from 'src/app/config/constants/apiUrl';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {SidekiqJob} from '../models/sidekiq-job';
import {TaskPrerequisite} from '../models/task-prerequisite';
import {
  UnitContentLink,
  defaultTaskSheetRoute,
  normalizeContentRoute,
} from '../models/unit-content-link';
import {MappingFunctions} from './mapping-fn';
import {OverseerStepService} from './overseer-step.service';
import {TaskPrerequisiteService} from './task-prerequisite.service';
import {UnitContentLinkService} from './unit-content-link.service';

type TaskDates = Pick<TaskDefinition, 'startDate' | 'targetDate' | 'dueDate' | 'gradeDueDates'>;

@Injectable()
export class TaskDefinitionService extends CachedEntityService<TaskDefinition> {
  protected readonly endpointFormat = 'units/:unitId:/task_definitions/:id:';

  public placeModuleTasks(unit: Unit, taskDefinitionIds: number[]): Observable<TaskDefinition[]> {
    return this.post<{id: number}[]>(
      {unitId: unit.id},
      {
        endpointFormat: 'units/:unitId:/module_task_definitions',
        body: {task_definition_ids: taskDefinitionIds},
      },
    ).pipe(
      map((placements) =>
        placements.map((placement) =>
          unit.taskDefinitionCache.getOrCreate(placement.id, this, placement, {
            constructorParams: unit,
            updateOnCacheRead: false,
          }),
        ),
      ),
    );
  }

  constructor(
    httpClient: HttpClient,
    private learningOutcomeService: LearningOutcomeService,
    private taskPrerequisiteService: TaskPrerequisiteService,
    private overseerStepService: OverseerStepService,
    private unitContentLinkService: UnitContentLinkService,
  ) {
    super(httpClient, API_URL);

    this.mapping.addKeys(
      'id',
      'moduleTaskDefinitionId',
      'abbreviation',
      'name',
      'description',
      'weighting',
      'targetGrade',
      'similarityLanguage',
      'hasJplagReport',
      'assessInPortfolioOnly',
      'requiresDiscussion',
      'allowStudentSkillSelection',
      {
        keys: 'targetDate',
        toEntityFn: MappingFunctions.mapDateToEndOfDay,
        toJsonFn: MappingFunctions.mapDayToJson,
      },
      {
        keys: 'dueDate',
        toEntityFn: MappingFunctions.mapDateToEndOfDay,
        toJsonFn: MappingFunctions.mapDayToJson,
      },
      {
        keys: 'startDate',
        toEntityFn: MappingFunctions.mapDateToDay,
        toJsonFn: MappingFunctions.mapDayToJson,
      },
      {
        keys: 'uploadRequirements',
        toJsonFn: (taskDef: TaskDefinition, _key: string) => {
          return JSON.stringify(
            taskDef.uploadRequirements?.map((upreq) => {
              return {
                key: upreq.key,
                name: upreq.name,
                type: upreq.type,
                tii_check: upreq.tiiCheck,
                tii_pct: upreq.tiiPct,
                submission_history: upreq.submissionHistory,
              };
            }),
          );
        },
        toEntityFn: (data: object, key: string) => {
          return (
            data[key] as {
              key: string;
              name: string;
              type: string;
              tii_check: boolean;
              tii_pct: number;
              submission_history: boolean;
            }[]
          )?.map((upreq) => {
            return {
              key: upreq.key,
              name: upreq.name,
              type: upreq.type,
              tiiCheck: upreq.tii_check,
              tiiPct: upreq.tii_pct,
              submissionHistory: upreq.submission_history,
            };
          });
        },
      },
      {
        keys: ['tutorialStream', 'tutorial_stream_abbr'],
        toEntityFn: (data: object, key: string, taskDef: TaskDefinition) => {
          return taskDef.unit.tutorialStreamsCache.get(data[key]);
        },
        toJsonFn: (taskDef: TaskDefinition, _key: string) => {
          return taskDef.tutorialStream?.abbreviation;
        },
      },
      'plagiarismWarnPct',
      'restrictStatusUpdates',
      'staffManagedTask',
      {
        keys: ['groupSet', 'group_set_id'],
        toEntityFn: (data: object, key: string, taskDef: TaskDefinition) => {
          if (data[key]) {
            return taskDef.unit.groupSetsCache.get(data[key]);
          } else {
            return data[key];
          }
        },
        toJsonFn: (taskDef: TaskDefinition, _key: string) => {
          return taskDef.groupSet?.id;
        },
      },
      'hasTaskSheet',
      'hasTaskResources',
      'hasUploadedTaskResources',
      'hasTaskAssessmentResources',
      'hasTaskAssessmentScript',
      'scormEnabled',
      'hasScormData',
      {
        keys: ['contentLinkChanges', 'content_links'],
        toJsonFn: (task: TaskDefinition) => {
          const changes = Object.entries(task.contentLinkChanges);
          if (!changes.length || task.moduleTaskDefinitionId) {
            return undefined;
          }

          return changes.map(([contextType, {unitContentSiteId, route}]) => {
            const defaultRoute =
              contextType === 'task_definition' ? defaultTaskSheetRoute(task.abbreviation) : '';
            return {
              context_type: contextType,
              unit_content_site_id: unitContentSiteId,
              route: unitContentSiteId ? normalizeContentRoute(route || defaultRoute) : undefined,
            };
          });
        },
      },
      {
        keys: ['contentLink', 'content_link'],
        toEntityFn: (data, key, task) =>
          this.mapContentLink(task.unit, task.contentLink, data[key]),
      },
      {
        keys: ['taskResourceLink', 'task_resource_link'],
        toEntityFn: (data, key, task) =>
          this.mapContentLink(task.unit, task.taskResourceLink, data[key]),
      },
      'scormAllowReview',
      'scormBypassTest',
      'scormTimeDelayEnabled',
      'scormAttemptLimit',
      'isGraded',
      'maxQualityPts',
      'overseerImageId',
      'assessmentEnabled',
      'discussionPromptsCount',
      {
        keys: 'ilos',
        toEntityOp: (data: object, key: string, taskDefinition: TaskDefinition) => {
          data[key]?.forEach((ilo) => {
            taskDefinition.learningOutcomesCache.getOrCreate(
              ilo['id'],
              this.learningOutcomeService,
              ilo,
            );
          });
        },
      },
      'useResourcesForJplagBaseCode',
      'lockAssessmentsToTutorialStream',
      {
        keys: 'overseerSteps',
        toEntityOp: (data: object, key: string, taskDefinition: TaskDefinition) => {
          taskDefinition.overseerStepsCache.clear();
          data[key]?.forEach((overseerStep) => {
            taskDefinition.overseerStepsCache.getOrCreate(
              overseerStep['id'],
              this.overseerStepService,
              overseerStep,
              {
                constructorParams: taskDefinition,
              },
            );
          });
        },
      },
      'overseerResourceFiles',
      {
        keys: ['gradeDueDates', 'grade_due_dates'],
        toEntityFn: (data: object, key: string) => {
          return (data[key] ?? []).map((gradeDate) => ({
            targetGrade: gradeDate.target_grade,
            targetDueDate: gradeDate.target_due_date
              ? MappingFunctions.mapDateToDay(gradeDate, 'target_due_date', null)
              : undefined,
            startDate: gradeDate.start_date
              ? MappingFunctions.mapDateToDay(gradeDate, 'start_date', null)
              : undefined,
          }));
        },
      },
      {
        keys: ['submissionOpensOn', 'submission_opens_on'],
        toEntityFn: (data: object, key: string) =>
          data[key] ? MappingFunctions.mapDateToDay(data, key, null) : null,
        toJsonFn: (taskDefinition: TaskDefinition, key: string) =>
          taskDefinition.submissionOpensOn === null
            ? null
            : MappingFunctions.mapDayToJson(taskDefinition, key),
      },
    );

    this.mapping.mapAllKeysToJsonExcept(
      'id',
      'hasTaskSheet',
      'hasTaskResources',
      'hasUploadedTaskResources',
      'hasTaskAssessmentResources',
      'hasScormData',
      'contentLink',
      'taskResourceLink',
      'gradeDueDates', // Saved directly by Manage Due Dates.
    );
  }

  private mapContentLink(
    unit: Unit,
    previous: UnitContentLink | undefined,
    data: {id: number} | null,
  ): UnitContentLink | undefined {
    if (previous && previous.id !== data?.id) {
      unit.unitContentLinkCache.delete(previous);
    }
    if (!data) {
      return undefined;
    }
    return unit.unitContentLinkCache.getOrCreate(data.id, this.unitContentLinkService, data, {
      constructorParams: unit,
    });
  }

  public override createInstanceFrom(_json: object, other?: Unit): TaskDefinition {
    return new TaskDefinition(other);
  }

  public updateDates(task: TaskDefinition, previous: TaskDates): Observable<void> {
    const dates: Record<string, unknown> = {};
    if (task.startDate !== previous.startDate) {
      dates.start_date = MappingFunctions.mapDayToJson(task, 'startDate') ?? null;
    }
    if (task.targetDate !== previous.targetDate) {
      dates.target_date = MappingFunctions.mapDayToJson(task, 'targetDate') ?? null;
    }
    if (task.dueDate !== previous.dueDate) {
      dates.due_date = MappingFunctions.mapDayToJson(task, 'dueDate') ?? null;
    }

    if (task.unit.allowFlexibleDates) {
      // The API replaces both dates for each submitted grade, including resets.
      const changedGrades = task.gradeDueDates.filter((row) => {
        const old = previous.gradeDueDates.find((date) => date.targetGrade === row.targetGrade);
        return !old || old.startDate !== row.startDate || old.targetDueDate !== row.targetDueDate;
      });
      if (changedGrades.length) {
        dates.grade_due_dates = changedGrades.map((row) => ({
          target_grade: row.targetGrade,
          target_due_date: MappingFunctions.mapDayToJson(row, 'targetDueDate'),
          start_date: MappingFunctions.mapDayToJson(row, 'startDate'),
        }));
      }
    }

    const keys = Object.keys(dates);
    if (!keys.length) {
      return of(undefined);
    }

    return this.put<Record<string, unknown>>(
      {unitId: task.unitId, id: task.id},
      {body: {task_def: dates}},
    ).pipe(
      map((response) => {
        // The response is a full task, which can include older values for other edits.
        const saved = Object.fromEntries(keys.map((key) => [key, response[key]]));
        task.updateFromJson(saved, this.mapping);
        task.unit.taskDefinitionCache.add(task);
      }),
    );
  }

  public uploadTaskSheet(taskDefinition: TaskDefinition, file: File): Observable<boolean> {
    const formData = new FormData();
    formData.append('file', file);
    return AppInjector.get(HttpClient).post<boolean>(taskDefinition.taskSheetUploadUrl, formData);
  }

  public uploadTaskResources(taskDefinition: TaskDefinition, file: File): Observable<boolean> {
    const formData = new FormData();
    formData.append('file', file);
    return AppInjector.get(HttpClient).post<boolean>(
      taskDefinition.taskResourcesUploadUrl,
      formData,
    );
  }

  public uploadOverseerResources(taskDefinition: TaskDefinition, file: File): Observable<string[]> {
    const formData = new FormData();
    formData.append('file', file);
    return AppInjector.get(HttpClient).post<string[]>(
      taskDefinition.taskOverseerResourcesUploadUrl,
      formData,
    );
  }

  public uploadScormData(taskDefinition: TaskDefinition, file: File): Observable<boolean> {
    const formData = new FormData();
    formData.append('file', file);
    return AppInjector.get(HttpClient).post<boolean>(taskDefinition.scormDataUploadUrl, formData);
  }

  public addTaskPrerequisite(
    taskDefinition: TaskDefinition,
    prerequsite: TaskDefinition,
  ): Observable<TaskPrerequisite> {
    return AppInjector.get(HttpClient).post<TaskPrerequisite>(taskDefinition.taskPrerequisiteUrl, {
      task_def_id: taskDefinition.id,
      prerequisite_id: prerequsite.id,
    });
  }

  public updateTaskPrerequisite(
    taskPrerequisiteLink: TaskPrerequisite,
    taskStatus: TaskStatusEnum,
  ): Observable<boolean> {
    return AppInjector.get(HttpClient).put<boolean>(
      `${taskPrerequisiteLink.taskDefinition.taskPrerequisiteUrl}/${taskPrerequisiteLink.id}`,
      {
        task_status_required: taskStatus,
      },
    );
  }

  public zipSubmissionFiles(taskDefinition: TaskDefinition): Observable<SidekiqJob> {
    const url = `${AppInjector.get(DoubtfireConstants).API_URL}/submission/units/${taskDefinition.unit.id}/task_definitions/${taskDefinition.id}/download_submissions/zip`;
    const httpClient = AppInjector.get(HttpClient);
    return httpClient.get<SidekiqJob>(url);
  }

  public zipSubmissionPdfs(taskDefinition: TaskDefinition): Observable<SidekiqJob> {
    const url = `${AppInjector.get(DoubtfireConstants).API_URL}/submission/units/${taskDefinition.unit.id}/task_definitions/${taskDefinition.id}/student_pdfs/zip`;
    const httpClient = AppInjector.get(HttpClient);
    return httpClient.get<SidekiqJob>(url);
  }
}
