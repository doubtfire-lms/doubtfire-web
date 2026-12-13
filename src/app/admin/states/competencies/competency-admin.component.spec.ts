import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {ActivatedRoute, Router, convertToParamMap} from '@angular/router';
import {BehaviorSubject, Subject, of} from 'rxjs';
import {Course} from 'src/app/api/models/course';
import {SkillLevel} from 'src/app/api/models/skills';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {CompetencyAdminComponent} from './competency-admin.component';

describe('CompetencyAdminComponent', () => {
  const course = Object.assign(new Course(), {id: 9, code: 'BIT'});
  const oldLevel = Object.assign(new SkillLevel(), {id: 20, skillId: 5, rank: 2});
  const newLevel = Object.assign(new SkillLevel(), {id: 21, skillId: 5, rank: 3});
  const definition = Object.assign(new UnitDefinition(), {
    id: 1045,
    code: 'FIT1045',
    requiredSkills: [oldLevel],
  });
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let request: Subject<UnitDefinition>;
  let component: CompetencyAdminComponent;
  const navigate = vi.fn();
  const success = vi.fn();
  const error = vi.fn();
  const saveUnitDefinition = vi.fn<CompetencyService['saveUnitDefinition']>();

  beforeEach(() => {
    vi.clearAllMocks();
    params = new BehaviorSubject(convertToParamMap({tab: 'courses', id: course.id}));
    request = new Subject();
    TestBed.configureTestingModule({
      providers: [
        CompetencyAdminComponent,
        {provide: ActivatedRoute, useValue: {paramMap: params}},
        {provide: Router, useValue: {navigate}},
        {
          provide: CompetencyService,
          useValue: {
            frameworks: () => of([]),
            courses: () => of([course]),
            unitDefinitions: () => of([definition]),
            setUnitSkillLevel: () => request,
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
    expect(success).toHaveBeenCalledWith('Skill level saved for FIT1045.');
  });

  it('keeps the saved mapping and reports an API error when clearing a skill fails', () => {
    component.saveUnitSkillLevel(definition, oldLevel.skillId, null);
    request.error(new Error('Request failed'));

    expect(component.unitDefinitions[0].requiredSkills).toEqual([oldLevel]);
    expect(component.unitSkillUpdateId).toBeNull();
    expect(error).toHaveBeenCalledWith('Could not update the skill level for FIT1045.');
    expect(success).not.toHaveBeenCalled();
  });
});
