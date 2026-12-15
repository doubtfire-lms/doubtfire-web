import {describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {of} from 'rxjs';
import {SkillLevelPickerComponent} from 'src/app/admin/states/competencies/skill-level-picker.component';
import type {StudentSkillClaim} from 'src/app/api/models/task';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {StudentSkillClaimsComponent} from './student-skill-claims.component';

describe('StudentSkillClaimsComponent', () => {
  function createEditor(
    previousClaims: (StudentSkillClaim & {verified_at?: string})[] = [],
    feedbackAvailable = true,
  ) {
    const skills = ['ARC', 'KNOT', 'SAIL', 'WIND'].map((code, index) => ({
      id: index + 1,
      code,
      name: code + ' practice',
      levels: [{id: (index + 1) * 10, skillId: index + 1, skillCode: code, rank: 2}],
    }));
    TestBed.configureTestingModule({
      imports: [StudentSkillClaimsComponent],
      providers: [
        {
          provide: CompetencyService,
          useValue: {
            frameworks: () => of([{skills}]),
            studentClaimOptions: () =>
              of({
                mappings: [],
                feedbackAvailable,
                previousClaims,
                unitSkillIds: [3, 4],
                courseSkillIds: [2],
                allowedLevelIds: new Set([10, 20, 40]),
              }),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(StudentSkillClaimsComponent);
    fixture.componentRef.setInput('task', {project: {id: 1}, definition: {id: 2}, skillClaims: []});
    fixture.detectChanges();
    return fixture;
  }

  it('prioritises eligible unit and course skills while keeping other skills searchable', () => {
    const fixture = createEditor();
    const picker: SkillLevelPickerComponent = fixture.debugElement.query(
      By.directive(SkillLevelPickerComponent),
    ).componentInstance;

    expect(picker.options.map((skill) => [skill.code, picker.tagFor(skill)])).toEqual([
      ['WIND', 'Unit specific'],
      ['KNOT', 'Course specific'],
      ['ARC', undefined],
    ]);
    picker.query = 'arc';
    expect(picker.options.map((skill) => skill.code)).toEqual(['ARC']);
  });

  it('pre-fills the latest claims and lets the student edit or remove them without cached task data', async () => {
    const previous = [
      {skill_level_id: 10, justification: 'I measured each arc.'},
      {skill_level_id: 20, justification: 'I tied a reef knot.'},
    ];
    const fixture = createEditor(previous);
    await fixture.whenStable();
    const editor = fixture.componentInstance;
    const fields = fixture.debugElement.queryAll(By.css('textarea'));
    expect(fields.map((field) => field.nativeElement.value)).toEqual(
      previous.map((claim) => claim.justification),
    );
    expect(editor.claims).toEqual(previous);
    expect(editor.hasChanges).toBe(false);
    editor.explanations[10] = 'I checked the arc against the template.';
    expect(editor.hasChanges).toBe(true);
    editor.remove(editor.selected[1]);
    expect(editor.claims).toEqual([{skill_level_id: 10, justification: editor.explanations[10]}]);
    editor.remove(editor.selected[0]);
    expect(editor.valid).toBe(true);
    expect(editor.claims).toEqual([]);
  });

  it('shows a previous claim for reference when the level is no longer eligible', () => {
    const fixture = createEditor([{skill_level_id: 30, justification: 'I trimmed the sail.'}]);
    expect(fixture.nativeElement.textContent).toContain('SAIL level 2 is no longer available');
    expect(fixture.nativeElement.textContent).toContain('I trimmed the sail.');
    expect(fixture.componentInstance.claims).toEqual([]);
    expect(fixture.componentInstance.valid).toBe(true);
  });

  it('shows sign-off only while the submitted level and explanation still match', () => {
    const fixture = createEditor([
      {
        skill_level_id: 10,
        justification: 'I measured the arc.',
        verified_at: '2026-01-01T12:00:00Z',
      },
    ]);
    const editor = fixture.componentInstance;
    expect(fixture.nativeElement.textContent).toContain('Signed off');
    editor.explanations[10] = 'I used a different method.';
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Signed off');
    editor.explanations[10] = ' I measured the arc. ';
    expect(editor.isSignedOff(editor.selected[0])).toBe(true);
    expect(editor.claims).toEqual([{skill_level_id: 10, justification: 'I measured the arc.'}]);
  });

  it('allows a late submission without offering or sending skill edits', () => {
    const fixture = createEditor(
      [{skill_level_id: 10, justification: 'I measured the arc.'}],
      false,
    );
    expect(fixture.nativeElement.textContent).toContain('feedback deadline has passed');
    expect(fixture.debugElement.query(By.directive(SkillLevelPickerComponent))).toBeNull();
    expect(fixture.componentInstance.valid).toBe(true);
    expect(fixture.componentInstance.claims).toEqual([]);
  });
});
