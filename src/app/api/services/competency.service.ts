import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {TaskStatusEnum} from 'src/app/api/models/task-status';
import API_URL from 'src/app/config/constants/apiUrl';

export interface SkillLevelDto {
  id: number;
  skill_id: number;
  name: string;
  rank: number;
  description: string;
  skill_code?: string;
  skill_name?: string;
  skill_description?: string;
  framework_id?: number;
  source?: 'unit_definition' | 'course';
}

export interface SkillDto {
  id: number;
  code: string;
  name: string;
  description: string;
  archived: boolean;
  levels: SkillLevelDto[];
}

export interface FrameworkDto {
  id: number;
  code: string;
  name: string;
  version: string;
  description: string;
  archived: boolean;
  skills: SkillDto[];
}

export type FrameworkInput = Pick<
  FrameworkDto,
  'code' | 'name' | 'version' | 'description' | 'archived'
> & {
  id?: number;
};

export type SkillInput = Pick<SkillDto, 'code' | 'name' | 'description' | 'archived'> & {
  id?: number;
};

export type SkillLevelInput = Pick<SkillLevelDto, 'name' | 'rank' | 'description'> & {
  id?: number;
};

export interface CourseUnitGroupDto {
  id: number;
  name: string;
  min_units: number;
  position: number;
}

export interface CourseUnitDto {
  unit_definition_id: number;
  course_unit_group_id: number | null;
}

export interface CourseDto {
  id?: number;
  code: string;
  name: string;
  description: string;
  version: string;
  kind: 'degree' | 'major' | 'minor';
  framework_ids: number[];
  unit_groups: CourseUnitGroupDto[];
  units: CourseUnitDto[];
  required_skills: SkillLevelDto[];
}

export interface UnitDefinitionDto {
  id?: number;
  code: string;
  name: string;
  description: string;
  version: string;
  required_skills: SkillLevelDto[];
}

export interface SkillEvidenceDto extends SkillLevelDto {
  evidence_id: number;
  submitted_at: string;
  endorsed_at?: string;
}

export interface SkillProgressDto {
  unit_definition?: UnitDefinitionDto;
  tasks: {
    task_definition_id: number;
    abbreviation: string;
    name: string;
    task_id?: number;
    status?: TaskStatusEnum;
    skills: SkillLevelDto[];
    evidence: SkillEvidenceDto[];
  }[];
}

export interface UnitDefinitionOptionsDto extends UnitDefinitionAssignmentDto {
  options: {id: number; name: string; version: string; required_skill_count: number}[];
}

export interface UnitDefinitionAssignmentDto {
  unit_id: number;
  unit_definition_id: number | null;
  code: string;
  name: string;
  description: string;
}

@Injectable({providedIn: 'root'})
export class CompetencyService {
  constructor(private http: HttpClient) {}

  frameworks(): Observable<FrameworkDto[]> {
    return this.http.get<FrameworkDto[]>(`${API_URL}/skill_frameworks`);
  }

  saveFramework(framework: FrameworkInput): Observable<FrameworkDto> {
    const {id, ...attributes} = framework;
    const body = {skill_framework: attributes};
    return id
      ? this.http.put<FrameworkDto>(`${API_URL}/skill_frameworks/${id}`, body)
      : this.http.post<FrameworkDto>(`${API_URL}/skill_frameworks`, body);
  }

  saveSkill(frameworkId: number, skill: SkillInput): Observable<SkillDto> {
    const {id, ...attributes} = skill;
    const body = {skill: attributes};
    return id
      ? this.http.put<SkillDto>(`${API_URL}/skills/${id}`, body)
      : this.http.post<SkillDto>(`${API_URL}/skill_frameworks/${frameworkId}/skills`, body);
  }

  saveSkillLevel(skillId: number, level: SkillLevelInput): Observable<SkillLevelDto> {
    const {id, ...attributes} = level;
    const body = {skill_level: attributes};
    return id
      ? this.http.put<SkillLevelDto>(`${API_URL}/skill_levels/${id}`, body)
      : this.http.post<SkillLevelDto>(`${API_URL}/skills/${skillId}/levels`, body);
  }

  courses(): Observable<CourseDto[]> {
    return this.http.get<CourseDto[]>(`${API_URL}/courses`);
  }

  unitDefinitions(): Observable<UnitDefinitionDto[]> {
    return this.http.get<UnitDefinitionDto[]>(`${API_URL}/unit_definitions`);
  }

  saveCourse(course: CourseDto, levelIds: number[]): Observable<CourseDto> {
    const {code, name, description, version, kind, framework_ids} = course;
    const body = {
      course: {code, name, description, version, kind, framework_ids, skill_level_ids: levelIds},
    };
    return course.id
      ? this.http.put<CourseDto>(`${API_URL}/courses/${course.id}`, body)
      : this.http.post<CourseDto>(`${API_URL}/courses`, body);
  }

  addUnitGroup(courseId: number, name: string, minUnits: number): Observable<CourseDto> {
    return this.http.post<CourseDto>(`${API_URL}/courses/${courseId}/unit_groups`, {
      unit_group: {name, min_units: minUnits},
    });
  }

  updateUnitGroup(
    courseId: number,
    group: Pick<CourseUnitGroupDto, 'id' | 'name' | 'min_units'>,
  ): Observable<CourseDto> {
    return this.http.put<CourseDto>(`${API_URL}/courses/${courseId}/unit_groups/${group.id}`, {
      unit_group: {name: group.name, min_units: group.min_units},
    });
  }

  deleteUnitGroup(courseId: number, groupId: number): Observable<CourseDto> {
    return this.http.delete<CourseDto>(`${API_URL}/courses/${courseId}/unit_groups/${groupId}`);
  }

  // Adds the unit to the course, or moves it into the group (null = core).
  placeCourseUnit(
    courseId: number,
    unitDefinitionId: number,
    groupId: number | null,
  ): Observable<CourseDto> {
    return this.http.put<CourseDto>(
      `${API_URL}/courses/${courseId}/unit_definitions/${unitDefinitionId}`,
      groupId ? {course_unit_group_id: groupId} : {},
    );
  }

  removeCourseUnit(courseId: number, unitDefinitionId: number): Observable<CourseDto> {
    return this.http.delete<CourseDto>(
      `${API_URL}/courses/${courseId}/unit_definitions/${unitDefinitionId}`,
    );
  }

  setUnitSkillLevel(
    definitionId: number,
    skillId: number,
    levelId: number | null,
  ): Observable<UnitDefinitionDto> {
    const url = `${API_URL}/unit_definitions/${definitionId}/skills/${skillId}`;
    return levelId
      ? this.http.put<UnitDefinitionDto>(url, {skill_level_id: levelId})
      : this.http.delete<UnitDefinitionDto>(url);
  }

  saveUnitDefinition(
    definition: UnitDefinitionDto,
    levelIds: number[],
  ): Observable<UnitDefinitionDto> {
    const body = {unit_definition: {...definition, skill_level_ids: levelIds}};
    return definition.id
      ? this.http.put<UnitDefinitionDto>(`${API_URL}/unit_definitions/${definition.id}`, body)
      : this.http.post<UnitDefinitionDto>(`${API_URL}/unit_definitions`, body);
  }

  unitDefinitionOptions(unitId: number): Observable<UnitDefinitionOptionsDto> {
    return this.http.get<UnitDefinitionOptionsDto>(`${API_URL}/units/${unitId}/unit_definition`);
  }

  assignUnit(unitId: number, unitDefinitionId: number): Observable<UnitDefinitionAssignmentDto> {
    return this.http.put<UnitDefinitionAssignmentDto>(
      `${API_URL}/units/${unitId}/unit_definition`,
      {
        unit_definition_id: unitDefinitionId,
      },
    );
  }

  unassignUnit(unitId: number): Observable<UnitDefinitionAssignmentDto> {
    return this.http.delete<UnitDefinitionAssignmentDto>(
      `${API_URL}/units/${unitId}/unit_definition`,
    );
  }

  taskMappings(unitId: number, taskDefinitionId: number): Observable<SkillLevelDto[]> {
    return this.http.get<SkillLevelDto[]>(
      `${API_URL}/units/${unitId}/task_definitions/${taskDefinitionId}/skill_mappings`,
    );
  }

  suggestions(unitId: number): Observable<SkillLevelDto[]> {
    return this.http.get<SkillLevelDto[]>(`${API_URL}/units/${unitId}/skill_suggestions`);
  }

  saveTaskMappings(
    unitId: number,
    taskDefinitionId: number,
    skillLevelIds: number[],
  ): Observable<SkillLevelDto[]> {
    return this.http.put<SkillLevelDto[]>(
      `${API_URL}/units/${unitId}/task_definitions/${taskDefinitionId}/skill_mappings`,
      {skill_level_ids: skillLevelIds},
    );
  }

  progress(projectId: number): Observable<SkillProgressDto> {
    return this.http.get<SkillProgressDto>(`${API_URL}/projects/${projectId}/skill_progress`);
  }
}
