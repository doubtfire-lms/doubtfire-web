import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Course} from 'src/app/api/models/course';
import {CourseUnitPlacement} from 'src/app/api/models/course-unit-placement';
import API_URL from 'src/app/config/constants/apiUrl';
import {CourseUnitGroupService} from './course-unit-group.service';
import {SkillFrameworkService} from './skills/skill-framework.service';
import {SkillLevelService} from './skills/skill-level.service';
import {UnitDefinitionService} from './unit-definition.service';

@Injectable({providedIn: 'root'})
export class CourseService extends CachedEntityService<Course> {
  protected readonly endpointFormat = 'courses/:id:';

  constructor(
    http: HttpClient,
    private groups: CourseUnitGroupService,
    private definitions: UnitDefinitionService,
    private levels: SkillLevelService,
    private frameworks: SkillFrameworkService,
  ) {
    super(http, API_URL);
    this.mapping.addKeys(
      'id',
      'code',
      'name',
      'description',
      'version',
      'kind',
      'studentClaimCap',
      'studentSkillCaps',
      {
        keys: 'frameworkIds',
        toEntityOp: (data: {framework_ids?: number[]}, _key: string, course: Course) => {
          course.frameworkIds = data.framework_ids ?? [];
          course.frameworksCache.clear();
          for (const id of course.frameworkIds) {
            course.frameworksCache.add(
              this.frameworks.cache.getOrCreate(id, this.frameworks, {id}),
            );
          }
        },
      },
      {
        keys: 'unitGroups',
        toEntityOp: (data: {unit_groups?: object[]}, _key: string, course: Course) => {
          course.unitGroupsCache.clear();
          for (const json of data.unit_groups ?? []) {
            const group = this.groups.cache.getOrCreate(json['id'], this.groups, json);
            course.unitGroupsCache.add(group);
          }
        },
      },
      {
        keys: 'units',
        toEntityOp: (
          data: {units?: {unit_definition_id: number; course_unit_group_id: number | null}[]},
          _key: string,
          course: Course,
        ) => {
          for (const placement of course.units) {
            placement.definition?.coursesCache.delete(course);
          }
          course.units = (data.units ?? []).map((json) => {
            const placement = new CourseUnitPlacement();
            placement.unitDefinitionId = json.unit_definition_id;
            placement.courseUnitGroupId = json.course_unit_group_id;
            placement.definition = this.definitions.cache.getOrCreate(
              json.unit_definition_id,
              this.definitions,
              {id: json.unit_definition_id},
            );
            placement.definition.coursesCache.add(course);
            return placement;
          });
        },
      },
      {
        keys: 'requiredSkills',
        toEntityOp: (data: {required_skills?: object[]}, _key: string, course: Course) => {
          course.requiredSkills = (data.required_skills ?? []).map((json) =>
            this.levels.cache.getOrCreate(json['id'], this.levels, json),
          );
        },
      },
    );
  }

  public createInstanceFrom(): Course {
    return new Course();
  }
}
