import {beforeEach, describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {Course} from 'src/app/api/models/course';
import {CourseUnitGroup} from 'src/app/api/models/course-unit-group';
import {CourseUnitPlacement} from 'src/app/api/models/course-unit-placement';
import {SkillLevel} from 'src/app/api/models/skills';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {CourseUnitsTableComponent} from './course-units-table.component';

describe('CourseUnitsTableComponent skill coverage', () => {
  const target = Object.assign(new SkillLevel(), {skillId: 1, rank: 3, skillCode: 'MAP'});
  let table: CourseUnitsTableComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CourseUnitsTableComponent, {provide: CompetencyService, useValue: {}}],
    });
    table = TestBed.inject(CourseUnitsTableComponent);
  });

  function buildCoverage(
    minUnits: number,
    electiveRanks: (number | null)[],
    coreRanks: number[] = [],
  ) {
    const group = Object.assign(new CourseUnitGroup(), {
      id: 5,
      name: 'Sky survey electives',
      minUnits,
    });
    const units = [
      ...electiveRanks.map((rank) => ({rank, courseUnitGroupId: group.id})),
      ...coreRanks.map((rank) => ({rank, courseUnitGroupId: null})),
    ];
    table.course = Object.assign(new Course(), {
      id: 1,
      requiredSkills: [target],
      units: units.map(({courseUnitGroupId}, index) =>
        Object.assign(new CourseUnitPlacement(), {unitDefinitionId: index + 1, courseUnitGroupId}),
      ),
    });
    table.course.unitGroupsCache.add(group);
    table.unitDefinitions = units.map(({rank}, index) =>
      Object.assign(new UnitDefinition(), {
        id: index + 1,
        code: `CLOUD${index + 1}`,
        requiredSkills: rank === null ? [] : [Object.assign(new SkillLevel(), target, {rank})],
      }),
    );
    table.ngOnChanges();
    return table.coverage[target.skillId];
  }

  it('marks the target met when the minimum forces a choice that reaches it', () => {
    expect(buildCoverage(2, [3, 4, null])).toEqual({
      highest: 4,
      state: 'met',
      hint: 'Every valid selection from Sky survey electives includes a unit that reaches level 3.',
    });
  });

  it('flags elective coverage when enough choices fall below the target', () => {
    expect(buildCoverage(2, [3, 2, null]).state).toBe('electives');
  });

  it('does not count an elective group with too few units to meet its minimum', () => {
    expect(buildCoverage(3, [3, null]).state).toBe('electives');
  });

  it('marks the target met when a core unit reaches the target', () => {
    expect(buildCoverage(1, [null], [3]).hint).toBe('A core unit reaches level 3.');
  });
});
