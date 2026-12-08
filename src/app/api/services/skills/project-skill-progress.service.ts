import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {ProjectSkillProgress, SkillEvidence, SkillOpportunity} from 'src/app/api/models/skills';
import type {TaskStatusEnum} from 'src/app/api/models/task-status';
import API_URL from 'src/app/config/constants/apiUrl';
import {UnitDefinitionService} from '../unit-definition.service';
import {SkillLevelService} from './skill-level.service';

@Injectable({providedIn: 'root'})
export class ProjectSkillProgressService extends CachedEntityService<ProjectSkillProgress> {
  protected readonly endpointFormat = 'projects/:id:/skill_progress';

  constructor(
    http: HttpClient,
    private definitions: UnitDefinitionService,
    private levels: SkillLevelService,
  ) {
    super(http, API_URL);
    this.mapping.addKeys(
      {
        keys: 'unitDefinition',
        toEntityFn: (data: {unit_definition?: {id: number}}) => {
          const definition = data.unit_definition;
          return definition
            ? this.definitions.cache.getOrCreate(definition.id, this.definitions, definition)
            : undefined;
        },
      },
      {
        keys: 'tasks',
        toEntityOp: (
          data: {
            tasks?: {
              task_definition_id: number;
              abbreviation: string;
              name: string;
              task_id?: number;
              status?: TaskStatusEnum;
              skills: {id: number}[];
              evidence: ({id: number} & {
                evidence_id: number;
                submitted_at: string;
                endorsed_at?: string;
              })[];
            }[];
          },
          _key: string,
          progress: ProjectSkillProgress,
        ) => {
          progress.tasks = (data.tasks ?? []).map((row) => {
            const opportunity = new SkillOpportunity();
            opportunity.taskDefinitionId = row.task_definition_id;
            opportunity.abbreviation = row.abbreviation;
            opportunity.name = row.name;
            opportunity.taskId = row.task_id;
            opportunity.status = row.status;
            opportunity.skills = row.skills.map((json) =>
              this.levels.cache.getOrCreate(json.id, this.levels, json),
            );
            opportunity.evidence = row.evidence.map((json) => {
              const level = this.levels.cache.getOrCreate(json.id, this.levels, json);
              const evidence = Object.assign(new SkillEvidence(), level);
              evidence.evidenceId = json.evidence_id;
              evidence.submittedAt = json.submitted_at;
              evidence.endorsedAt = json.endorsed_at;
              return evidence;
            });
            return opportunity;
          });
        },
      },
    );
  }

  public createInstanceFrom(): ProjectSkillProgress {
    return new ProjectSkillProgress();
  }
}
