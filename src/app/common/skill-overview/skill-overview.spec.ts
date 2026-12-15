import {describe, expect, it} from 'vitest';
import {SkillEvidence, SkillLevel, SkillOpportunity} from 'src/app/api/models/skills';
import {taskSkillStamps} from './skill-overview';

describe('taskSkillStamps', () => {
  it('distinguishes higher and additional claims from previous task mappings', () => {
    const task = new SkillOpportunity();
    const base = Object.assign(new SkillLevel(), {id: 10, skillId: 1, rank: 1});
    task.skills = [base];
    task.evidence = [
      Object.assign(new SkillEvidence(), {id: 11, skillId: 1, rank: 3, studentSelected: true}),
      Object.assign(new SkillEvidence(), {
        id: 20,
        skillId: 2,
        studentSelected: true,
        endorsedAt: '2026-08-12T11:30:00Z',
      }),
      Object.assign(new SkillEvidence(), {id: 30, skillId: 3}),
    ];

    const stamps = taskSkillStamps(task);
    expect(stamps.get(1)).toMatchObject([
      {level: base, state: 'mapped'},
      {state: 'submitted', studentSelected: true, earlierMapping: false},
    ]);
    expect(stamps.get(2)).toMatchObject([
      {state: 'endorsed', studentSelected: true, earlierMapping: false},
    ]);
    expect(stamps.get(3)).toMatchObject([{state: 'submitted', earlierMapping: true}]);
  });

  it('keeps a single student-selected stamp when the task later maps the claimed level', () => {
    const task = new SkillOpportunity();
    const level = Object.assign(new SkillLevel(), {id: 10, skillId: 1});
    task.skills = [level];
    task.evidence = [Object.assign(new SkillEvidence(), level, {studentSelected: true})];

    expect(taskSkillStamps(task).get(1)).toMatchObject([
      {level, state: 'submitted', studentSelected: true},
    ]);
  });
});
