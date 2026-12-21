import {beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialog} from '@angular/material/dialog';
import {provideRouter} from '@angular/router';
import {SkillEvidence, SkillLevel} from 'src/app/api/models/skills';
import {TaskSkillsCardComponent} from './task-skills-card.component';

describe('TaskSkillsCardComponent', () => {
  let fixture: ComponentFixture<TaskSkillsCardComponent>;
  const open = vi.fn();
  const base = Object.assign(new SkillLevel(), {
    id: 10,
    skillId: 1,
    skillName: 'Kite tuning',
    skillCode: 'GLIDE',
    name: 'Launch',
    rank: 1,
  });
  const higher = Object.assign(new SkillEvidence(), base, {id: 11, name: 'Soar', rank: 3});
  const claim = {
    skill_level_id: higher.id,
    justification: 'I tuned the bridle.',
    verified_at: null,
  };
  const reviewed = '2026-08-12T11:30:00Z';

  beforeEach(() => {
    open.mockReset();
    TestBed.configureTestingModule({
      imports: [TaskSkillsCardComponent],
      providers: [provideRouter([]), {provide: MatDialog, useValue: {open}}],
    });
    fixture = TestBed.createComponent(TaskSkillsCardComponent);
    fixture.componentRef.setInput('projectId', 51);
    fixture.componentRef.setInput('claims', []);
  });

  function render(skills: SkillLevel[], evidence: SkillEvidence[], status = 'ready_for_feedback') {
    fixture.componentRef.setInput('progress', {skills, evidence, status});
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('hides the card when the task has no skills and clears it on a task switch', () => {
    expect(render([base], []).querySelector('mat-card')).toBeTruthy();
    expect(render([], []).querySelector('mat-card')).toBeNull();
  });

  it('shows shared evidence on the module dashboard without a teaching unit link', () => {
    fixture.componentRef.setInput('projectId', null);
    const card = render(
      [base],
      [Object.assign(new SkillEvidence(), base, {endorsedAt: reviewed})],
      'complete',
    );
    expect(card.textContent).toContain('Awarded');
    expect(card.querySelector('a')).toBeNull();
  });

  it('changes one mapped level from grey to blue to green without duplicating it', () => {
    const card = render([base], [], 'not_started');
    expect(card.querySelector('.skill-evidence-stamp--mapped')).toBeTruthy();
    expect(card.textContent).toContain('Available');
    expect(card.querySelector('a')?.getAttribute('href')).toBe('/projects/51/skills');
    const submitted = Object.assign(new SkillEvidence(), base);
    render([base], [submitted]);
    expect(card.querySelectorAll('li')).toHaveLength(1);
    expect(card.querySelector('.skill-evidence-stamp--submitted')).toBeTruthy();
    render([base], [Object.assign(new SkillEvidence(), base, {endorsedAt: reviewed})], 'complete');
    expect(card.querySelector('.skill-evidence-stamp--endorsed')).toBeTruthy();
    expect(card.textContent).toContain('Awarded');
    expect(card.querySelector('[role="status"]')).toBeNull();
  });

  it('lists the higher claim below the task level and opens the student justification', () => {
    fixture.componentRef.setInput('claims', [claim]);
    const card = render([base], [higher]);
    const rows = card.querySelectorAll('li');
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain('Level 1 · Task level');
    expect(rows[1].textContent).toContain('Level 3 · Your claim');
    card.querySelector<HTMLButtonElement>('.skill-evidence-stamp--submitted')?.click();
    expect(open.mock.calls[0][1].data.justification).toBe(claim.justification);
    fixture.componentRef.setInput('claims', [{...claim, verified_at: reviewed}]);
    fixture.detectChanges();
    expect(card.textContent).toContain('Signed off');
    expect(card.querySelector('.skill-evidence-stamp--endorsed')).toBeTruthy();
  });

  it('flags a missing award after batch completion until the requested level is endorsed', () => {
    const awarded = Object.assign(new SkillEvidence(), base, {endorsedAt: reviewed});
    fixture.componentRef.setInput('claims', [{...claim, verified_at: reviewed}]);
    const card = render([base], [awarded, higher], 'complete');
    expect(card.querySelector('[role="status"]')?.textContent).toContain('Ask your tutor');
    expect(card.querySelectorAll('.skill-evidence-stamp--endorsed')).toHaveLength(1);
    expect(card.querySelectorAll('.skill-evidence-stamp--submitted')).toHaveLength(1);
    render(
      [base],
      [Object.assign(new SkillEvidence(), higher, {endorsedAt: reviewed})],
      'complete',
    );
    expect(card.querySelector('[role="status"]')).toBeNull();
    expect(card.textContent).not.toContain('Needs review');
  });
});
