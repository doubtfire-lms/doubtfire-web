import {describe, expect, it} from 'vitest';
import {SkillLevel, UnitSkillEvidence, UnitSkillProgress} from 'src/app/api/models/skills';
import {userSkillOverview} from './user-skill-overview';

function level(skillId: number, rank: number): SkillLevel {
  return Object.assign(new SkillLevel(), {
    id: 10 * skillId + rank,
    rank,
    skillId,
    skillCode: 'PROG',
    skillName: 'Programming',
  });
}

function offering(projectId: number, evidence: UnitSkillEvidence[]): UnitSkillProgress {
  return {
    projectId,
    unitId: projectId + 100,
    code: 'SIT101',
    name: 'Programming',
    teachingPeriod: 'T' + projectId + ' 2026',
    courseCodes: ['BIT'],
    evidence,
  };
}

describe('userSkillOverview', () => {
  it('combines a skill across offerings, preserving the level stamps and task counts for each unit', () => {
    const first = level(1, 1);
    const second = level(1, 2);
    const {rows, columns} = userSkillOverview([
      offering(2, [
        {level: second, submitted: 2, endorsed: 0},
        {level: first, submitted: 1, endorsed: 0},
      ]),
      offering(1, [{level: first, submitted: 3, endorsed: 2}]),
    ]);

    expect(rows.map((row) => row.id)).toEqual([2, 1]);
    expect(rows[0].subtitle).toBe('T2 2026 · BIT');
    expect(rows[0].link).toEqual(['/projects', 2, 'skills']);
    expect(rows[0].stamps.get(1)?.map((stamp) => stamp.level.rank)).toEqual([1, 2]);
    expect(rows[1].stamps.get(1)?.[0].state).toBe('endorsed');
    expect(columns).toHaveLength(1);
    const summary = columns[0].summary;
    expect(summary?.level).toBe(first);
    expect(summary?.label).toBe('Highest endorsed');
    expect(summary?.meter.rings.map((ring) => ring.endorsedPercent)).toEqual([50, 0]);
    expect(summary?.meter.overall).toMatchObject({submitted: 6, endorsed: 2});
  });

  it('keeps skills with identical codes separate and falls back to the highest submission', () => {
    const {columns} = userSkillOverview([
      offering(1, [
        {level: level(2, 1), submitted: 1, endorsed: 1},
        {level: level(1, 2), submitted: 1, endorsed: 0},
        {level: level(1, 1), submitted: 1, endorsed: 0},
      ]),
    ]);
    expect(columns.map((column) => column.skillId)).toEqual([1, 2]);
    expect(columns[0].summary?.level.rank).toBe(2);
    expect(columns[0].summary?.label).toBe('Highest submitted');
    expect(columns[0].summary?.met).toBe(false);
  });

  it('has no rows or columns without evidence', () => {
    expect(userSkillOverview([])).toEqual({rows: [], columns: []});
  });

  it('shows a shared award in both teaching units and counts it once overall', () => {
    const award = {level: level(1, 2), submitted: 1, endorsed: 1};
    const {rows, columns} = userSkillOverview(
      [offering(1, [award]), offering(2, [award])],
      [award],
    );
    expect(rows.map((row) => row.stamps.get(1)?.[0].state)).toEqual(['endorsed', 'endorsed']);
    expect(columns[0].summary?.meter.overall).toMatchObject({submitted: 1, endorsed: 1});
  });
});
