import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map, tap} from 'rxjs';
import {Course} from 'src/app/api/models/course';
import {CourseUnitGroup} from 'src/app/api/models/course-unit-group';
import {
  ProjectSkillProgress,
  Skill,
  SkillFramework,
  SkillLevel,
  SkillSuggestion,
  UserSkillProgress,
} from 'src/app/api/models/skills';
import type {SubmittedSkillClaim} from 'src/app/api/models/task';
import {Unit} from 'src/app/api/models/unit';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import API_URL from 'src/app/config/constants/apiUrl';
import {CourseService} from './course.service';
import {
  ProjectSkillProgressService,
  SkillFrameworkService,
  SkillLevelService,
  SkillService,
} from './skills';
import {UnitDefinitionService} from './unit-definition.service';
import {UnitService} from './unit.service';

type LevelRecord = {id: number; [key: string]: unknown};
type EvidenceCount = {skill_level_id: number; submitted: number; endorsed: number};
interface UserProgressResponse {
  user_name: string;
  levels: LevelRecord[];
  totals?: EvidenceCount[];
  units: {
    project_id: number;
    unit_id: number;
    code: string;
    name: string;
    teaching_period: string;
    course_codes: string[];
    evidence: EvidenceCount[];
  }[];
}
type UnitLinkRecord = {
  unit_id: number;
  unit_definition_id: number | null;
  code: string;
  name: string;
  description: string;
};

@Injectable({providedIn: 'root'})
export class CompetencyService {
  constructor(
    private http: HttpClient,
    private frameworksService: SkillFrameworkService,
    private skillsService: SkillService,
    private levelsService: SkillLevelService,
    private coursesService: CourseService,
    private definitionsService: UnitDefinitionService,
    private unitsService: UnitService,
    private progressService: ProjectSkillProgressService,
  ) {}

  frameworks(): Observable<SkillFramework[]> {
    return this.frameworksService.fetchAll(undefined, {cache: this.frameworksService.cache});
  }

  saveFramework(framework: SkillFramework): Observable<SkillFramework> {
    const {id, code, name, version, description, archived} = framework;
    const body = {skill_framework: {code, name, version, description, archived}};
    return id
      ? this.frameworksService.update(
          {id},
          {
            body,
            entity: this.frameworksService.cache.get(id) ?? framework,
          },
        )
      : this.frameworksService.create({}, {body, endpointFormat: 'skill_frameworks'});
  }

  saveSkill(frameworkId: number, skill: Skill): Observable<Skill> {
    const {id, code, name, description, archived} = skill;
    const body = {skill: {code, name, description, archived}};
    const request = id
      ? this.skillsService.update({id}, {body, entity: this.skillsService.cache.get(id) ?? skill})
      : this.skillsService.create(
          {frameworkId},
          {body, endpointFormat: 'skill_frameworks/:frameworkId:/skills'},
        );
    return request.pipe(
      tap((saved) => {
        const framework = this.frameworksService.cache.get(frameworkId);
        if (framework) {
          saved.framework = framework;
          framework.skillsCache.add(saved);
        }
      }),
    );
  }

  saveSkillLevel(skillId: number, level: SkillLevel): Observable<SkillLevel> {
    const {id, name, rank, description, official} = level;
    const details = {name, description, official};
    const request = id
      ? this.levelsService.update(
          {id},
          {body: {skill_level: details}, entity: this.levelsService.cache.get(id) ?? level},
        )
      : this.levelsService.create(
          {skillId},
          {body: {skill_level: {...details, rank}}, endpointFormat: 'skills/:skillId:/levels'},
        );
    return request.pipe(
      tap((saved) => {
        const skill = this.skillsService.cache.get(skillId);
        if (skill) {
          saved.skill = skill;
          skill.levelsCache.add(saved);
        }
      }),
    );
  }

  courses(): Observable<Course[]> {
    return this.coursesService.fetchAll(undefined, {cache: this.coursesService.cache});
  }

  unitDefinitions(): Observable<UnitDefinition[]> {
    return this.definitionsService.fetchAll(undefined, {cache: this.definitionsService.cache});
  }

  saveCourse(course: Course, levelIds: number[]): Observable<Course> {
    const {id, code, name, description, version, kind, frameworkIds} = course;
    const body = {
      course: {
        code,
        name,
        description,
        version,
        kind,
        framework_ids: frameworkIds,
        student_claim_cap: course.studentClaimCap,
        student_skill_caps: course.studentSkillCaps,
        skill_level_ids: levelIds,
      },
    };
    return id
      ? this.coursesService.update(
          {id},
          {body, entity: this.coursesService.cache.get(id) ?? course},
        )
      : this.coursesService.create({}, {body, endpointFormat: 'courses'});
  }

  addUnitGroup(courseId: number, name: string, minUnits: number): Observable<Course> {
    return this.updateCourseFromRequest(
      this.http.post<object>(`${API_URL}/courses/${courseId}/unit_groups`, {
        unit_group: {name, min_units: minUnits},
      }),
    );
  }

  updateUnitGroup(courseId: number, group: CourseUnitGroup): Observable<Course> {
    return this.updateCourseFromRequest(
      this.http.put<object>(`${API_URL}/courses/${courseId}/unit_groups/${group.id}`, {
        unit_group: {name: group.name, min_units: group.minUnits},
      }),
    );
  }

  deleteUnitGroup(courseId: number, groupId: number): Observable<Course> {
    return this.updateCourseFromRequest(
      this.http.delete<object>(`${API_URL}/courses/${courseId}/unit_groups/${groupId}`),
    );
  }

  placeCourseUnit(
    courseId: number,
    unitDefinitionId: number,
    groupId: number | null,
  ): Observable<Course> {
    return this.updateCourseFromRequest(
      this.http.put<object>(
        `${API_URL}/courses/${courseId}/unit_definitions/${unitDefinitionId}`,
        groupId ? {course_unit_group_id: groupId} : {},
      ),
    );
  }

  removeCourseUnit(courseId: number, unitDefinitionId: number): Observable<Course> {
    return this.updateCourseFromRequest(
      this.http.delete<object>(
        `${API_URL}/courses/${courseId}/unit_definitions/${unitDefinitionId}`,
      ),
    );
  }

  setUnitSkillLevel(
    definitionId: number,
    skillId: number,
    levelId: number | null,
  ): Observable<UnitDefinition> {
    const url = `${API_URL}/unit_definitions/${definitionId}/skills/${skillId}`;
    const request = levelId
      ? this.http.put<object>(url, {skill_level_id: levelId})
      : this.http.delete<object>(url);
    return request.pipe(
      map((json) =>
        this.definitionsService.cache.getOrCreate(json['id'], this.definitionsService, json),
      ),
    );
  }

  saveUnitDefinition(definition: UnitDefinition, levelIds: number[]): Observable<UnitDefinition> {
    const {id, code, name, description, version} = definition;
    const body = {
      unit_definition: {
        code,
        name,
        description,
        version,
        skill_level_ids: levelIds,
        student_claim_cap: definition.studentClaimCap,
        student_skill_caps: definition.studentSkillCaps,
      },
    };
    return id
      ? this.definitionsService.update(
          {id},
          {
            body,
            entity: this.definitionsService.cache.get(id) ?? definition,
          },
        )
      : this.definitionsService.create({}, {body, endpointFormat: 'unit_definitions'});
  }

  unitDefinitionOptions(unitId: number): Observable<UnitDefinition[]> {
    return this.http
      .get<
        UnitLinkRecord & {
          options: {id: number; name: string; version: string; required_skill_count: number}[];
        }
      >(`${API_URL}/units/${unitId}/unit_definition`)
      .pipe(
        map((response) => {
          this.cacheUnit(response);
          return response.options.map((option) =>
            this.definitionsService.cache.getOrCreate(option.id, this.definitionsService, option),
          );
        }),
      );
  }

  assignUnit(unitId: number, unitDefinitionId: number): Observable<Unit> {
    return this.http
      .put<UnitLinkRecord>(`${API_URL}/units/${unitId}/unit_definition`, {
        unit_definition_id: unitDefinitionId,
      })
      .pipe(map((response) => this.cacheUnit(response)));
  }

  unassignUnit(unitId: number): Observable<Unit> {
    return this.http
      .delete<UnitLinkRecord>(`${API_URL}/units/${unitId}/unit_definition`)
      .pipe(map((response) => this.cacheUnit(response)));
  }

  taskMappings(unitId: number, taskDefinitionId: number): Observable<SkillLevel[]> {
    return this.http
      .get<LevelRecord[]>(
        `${API_URL}/units/${unitId}/task_definitions/${taskDefinitionId}/skill_mappings`,
      )
      .pipe(map((rows) => this.cacheLevels(rows)));
  }

  studentClaimOptions(projectId: number, taskDefinitionId: number) {
    return this.http
      .get<{
        mappings: LevelRecord[];
        feedback_available: boolean;
        previous_claims: Pick<
          SubmittedSkillClaim,
          'skill_level_id' | 'justification' | 'verified_at'
        >[];
        allowed_level_ids: number[];
        unit_skill_ids: number[];
        course_skill_ids: number[];
      }>(`${API_URL}/projects/${projectId}/task_def_id/${taskDefinitionId}/skill_claim_options`)
      .pipe(
        map((response) => ({
          mappings: this.cacheLevels(response.mappings),
          feedbackAvailable: response.feedback_available,
          previousClaims: response.previous_claims,
          allowedLevelIds: new Set(response.allowed_level_ids),
          unitSkillIds: response.unit_skill_ids,
          courseSkillIds: response.course_skill_ids,
        })),
      );
  }

  verifySkillClaims(
    projectId: number,
    taskDefinitionId: number,
    claimIds: number[],
  ): Observable<string> {
    return this.http
      .put<{verified_at: string}>(
        `${API_URL}/projects/${projectId}/task_def_id/${taskDefinitionId}/skill_claim_review`,
        {claim_ids: claimIds},
      )
      .pipe(map((response) => response.verified_at));
  }

  suggestions(unitId: number): Observable<SkillSuggestion[]> {
    return this.http
      .get<(LevelRecord & {source: 'unit_definition' | 'course'})[]>(
        `${API_URL}/units/${unitId}/skill_suggestions`,
      )
      .pipe(
        map((rows) => rows.map((row) => new SkillSuggestion(this.cacheLevel(row), row.source))),
      );
  }

  saveTaskMappings(
    unitId: number,
    taskDefinitionId: number,
    skillLevelIds: number[],
  ): Observable<SkillLevel[]> {
    return this.http
      .put<LevelRecord[]>(
        `${API_URL}/units/${unitId}/task_definitions/${taskDefinitionId}/skill_mappings`,
        {skill_level_ids: skillLevelIds},
      )
      .pipe(map((rows) => this.cacheLevels(rows)));
  }

  progress(projectId: number): Observable<ProjectSkillProgress> {
    const progress = this.progressService.cache.get(projectId) ?? new ProjectSkillProgress();
    progress.id = projectId;
    return this.progressService.fetch(projectId, {entity: progress});
  }

  userProgress(userId: number): Observable<UserSkillProgress> {
    return this.http.get<UserProgressResponse>(`${API_URL}/users/${userId}/skill_progress`).pipe(
      map((response) => {
        const levels = new Map(response.levels.map((level) => [level.id, this.cacheLevel(level)]));
        const mapEvidence = (row: EvidenceCount) => ({
          level: levels.get(row.skill_level_id)!,
          submitted: row.submitted,
          endorsed: row.endorsed,
        });
        return {
          userName: response.user_name,
          totals: response.totals?.map(mapEvidence),
          units: response.units.map((unit) => ({
            projectId: unit.project_id,
            unitId: unit.unit_id,
            code: unit.code,
            name: unit.name,
            teachingPeriod: unit.teaching_period,
            courseCodes: unit.course_codes,
            evidence: unit.evidence.map(mapEvidence),
          })),
        };
      }),
    );
  }

  private updateCourseFromRequest(request: Observable<object>): Observable<Course> {
    return request.pipe(
      map((json) => this.coursesService.cache.getOrCreate(json['id'], this.coursesService, json)),
    );
  }

  private cacheUnit(response: UnitLinkRecord): Unit {
    return this.unitsService.cache.getOrCreate(response.unit_id, this.unitsService, {
      id: response.unit_id,
      unit_definition_id: response.unit_definition_id,
      code: response.code,
      name: response.name,
      description: response.description,
    });
  }

  private cacheLevel(json: LevelRecord): SkillLevel {
    return this.levelsService.cache.getOrCreate(json.id, this.levelsService, json);
  }

  private cacheLevels(rows: LevelRecord[]): SkillLevel[] {
    return rows.map((row) => this.cacheLevel(row));
  }
}
