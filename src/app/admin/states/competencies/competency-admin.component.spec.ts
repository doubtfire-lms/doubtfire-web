import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {ActivatedRoute, Router, convertToParamMap} from '@angular/router';
import {BehaviorSubject, Subject, of} from 'rxjs';
import {Course} from 'src/app/api/models/course';
import {CourseUnitGroup} from 'src/app/api/models/course-unit-group';
import {CourseUnitPlacement} from 'src/app/api/models/course-unit-placement';
import {SkillLevel} from 'src/app/api/models/skills';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {CompetencyAdminComponent} from './competency-admin.component';
import {CourseUnitsTableComponent} from './course-units-table.component';

describe('CompetencyAdminComponent', () => {
  const course = Object.assign(new Course(), {id: 9, code: 'FOG'});
  const otherCourse = Object.assign(new Course(), {id: 10, code: 'KITE'});
  const oldLevel = Object.assign(new SkillLevel(), {id: 20, skillId: 5, rank: 2});
  const newLevel = Object.assign(new SkillLevel(), {id: 21, skillId: 5, rank: 3});
  const definition = Object.assign(new UnitDefinition(), {
    id: 47,
    code: 'CLOUD101',
    requiredSkills: [oldLevel],
  });
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let request: Subject<UnitDefinition>;
  let placementRequest: Subject<Course>;
  let component: CompetencyAdminComponent;
  const navigate = vi.fn();
  const success = vi.fn();
  const error = vi.fn();
  const saveCourse = vi.fn<CompetencyService['saveCourse']>();
  const saveUnitDefinition = vi.fn<CompetencyService['saveUnitDefinition']>();

  beforeEach(() => {
    vi.clearAllMocks();
    params = new BehaviorSubject(convertToParamMap({tab: 'courses', id: course.id}));
    request = new Subject();
    placementRequest = new Subject();
    TestBed.configureTestingModule({
      providers: [
        CompetencyAdminComponent,
        {provide: ActivatedRoute, useValue: {paramMap: params}},
        {provide: Router, useValue: {navigate}},
        {
          provide: CompetencyService,
          useValue: {
            frameworks: () => of([]),
            courses: () => of([course, otherCourse]),
            unitDefinitions: () => of([definition]),
            setUnitSkillLevel: () => request,
            placeCourseUnit: () => placementRequest,
            saveCourse,
            saveUnitDefinition,
          },
        },
        {provide: UnitService, useValue: {fetchAll: () => of([])}},
        {provide: AlertService, useValue: {success, error}},
      ],
    });
    component = TestBed.inject(CompetencyAdminComponent);
    component.ngOnInit();
  });

  it('clears selections when switching tabs and honours links to a specific definition', () => {
    expect(component.course.id).toBe(course.id);

    component.onTabChange({index: 1});
    expect(navigate).toHaveBeenCalledWith(['/admin', 'curriculum', 'unit-definitions'], {
      replaceUrl: true,
    });
    params.next(convertToParamMap({tab: 'unit-definitions'}));
    expect(component.courseOpen).toBe(false);
    expect(component.unitDefinitionOpen).toBe(false);

    params.next(convertToParamMap({tab: 'unit-definitions', id: definition.id}));
    component.onTabChange({index: 1});
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(component.unitDefinition.id).toBe(definition.id);

    params.next(convertToParamMap({tab: 'courses'}));
    expect(component.unitDefinitionOpen).toBe(false);
    expect(component.courseOpen).toBe(false);
    expect(component.unitLevels).toEqual({});
  });

  it.each(['success', 'failure'])(
    'blocks course switching until a placement save ends in %s',
    (outcome) => {
      const table = new CourseUnitsTableComponent(TestBed.inject(CompetencyService));
      table.course = component.course;
      table.unitQuery = definition;
      component.courseUnitsTable = table;
      table.addUnit();

      component.openCourse(otherCourse.id);
      component.newCourse();
      expect(navigate).not.toHaveBeenCalled();
      expect(component.course.id).toBe(course.id);

      if (outcome === 'success') {
        placementRequest.next(course);
        placementRequest.complete();
      } else {
        placementRequest.error(new Error('Could not save placement'));
      }

      component.openCourse(otherCourse.id);
      expect(navigate).toHaveBeenCalledWith(['/admin', 'curriculum', 'courses', otherCourse.id]);
    },
  );

  it('keeps a placement response from changing a different open course', () => {
    params.next(convertToParamMap({tab: 'courses', id: otherCourse.id}));
    const selectedCourse = component.course;
    component.courseUnitsChanged(course);

    expect(component.course).toBe(selectedCourse);
  });

  it('keeps elective groups and draft edits when a placement changes after saving the course', () => {
    const saved = Object.assign(course.copy(), {name: 'Cloud Studies'});
    const group = Object.assign(new CourseUnitGroup(), {id: 12, name: 'Weather electives'});
    saved.unitGroupsCache.add(group);
    saveCourse.mockReturnValueOnce(of(saved));
    component.saveCourse();
    component.course.name = 'Cloud and Wind Studies';

    const placement = Object.assign(new CourseUnitPlacement(), {
      unitDefinitionId: definition.id,
      courseUnitGroupId: group.id,
    });
    saved.units = [placement];
    component.courseUnitsChanged(saved);

    expect(component.course.unitGroups).toEqual([group]);
    expect(component.course.units).toEqual([placement]);
    expect(component.course.name).toBe('Cloud and Wind Studies');
    expect(saved.unitGroups).toEqual([group]);
    expect(saved.name).toBe('Cloud Studies');
  });

  it('updates an editor opened during a matrix save and preserves its other draft edits', () => {
    component.saveUnitSkillLevel(definition, newLevel.skillId, newLevel.id);
    params.next(convertToParamMap({tab: 'unit-definitions', id: definition.id}));
    component.unitLevels[7] = 30;
    component.saveUnitDefinition();

    expect(saveUnitDefinition).not.toHaveBeenCalled();
    expect(component.unitLevels[newLevel.skillId]).toBe(oldLevel.id);
    expect(success).not.toHaveBeenCalled();

    request.next(Object.assign(definition.copy(), {requiredSkills: [newLevel]}));
    request.complete();

    expect(component.unitLevels).toEqual({[newLevel.skillId]: newLevel.id, 7: 30});
    expect(component.unitSkillUpdateId).toBeNull();
    expect(success).toHaveBeenCalledWith('Skill level saved for CLOUD101.');
  });

  it('keeps the saved mapping and reports an API error when clearing a skill fails', () => {
    component.saveUnitSkillLevel(definition, oldLevel.skillId, null);
    request.error(new Error('Request failed'));

    expect(component.unitDefinitions[0].requiredSkills).toEqual([oldLevel]);
    expect(component.unitSkillUpdateId).toBeNull();
    expect(error).toHaveBeenCalledWith('Could not update the skill level for CLOUD101.');
    expect(success).not.toHaveBeenCalled();
  });
});
