import {describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {ReviewSkillClaimsDialogComponent} from './skill-claims-dialog.component';

describe('ReviewSkillClaimsDialogComponent', () => {
  function review(mappings: {id: number; skillId: number; skillCode: string; rank: number}[]) {
    const claims = [
      {id: 1, skill_id: 10, code: 'WIND', rank: 3},
      {id: 2, skill_id: 20, code: 'GLIDE', rank: 4},
      {id: 3, skill_id: 30, code: 'TAIL', rank: 2},
    ];
    TestBed.configureTestingModule({
      imports: [ReviewSkillClaimsDialogComponent],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {claims, mappings, taskName: 'Kite tuning'},
        },
        {provide: MatDialogRef, useValue: {}},
      ],
    });
    const fixture = TestBed.createComponent(ReviewSkillClaimsDialogComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('compares by skill and highlights additional skills and increases of two or more levels', () => {
    const fixture = review([
      {id: 12, skillId: 20, skillCode: 'GLIDE', rank: 2},
      {id: 13, skillId: 10, skillCode: 'WIND', rank: 2},
      {id: 14, skillId: 40, skillCode: 'LINE', rank: 1},
    ]);

    const text = fixture.nativeElement.textContent.replace(/\s+/g, ' ');
    expect(text).toContain('LINE 1');
    expect(text).toMatch(/Task level 2\s*→\s*Claimed level 3/);
    expect(text).toContain('2 levels above task');
    expect(text).toMatch(/Additional skill\s*Claimed level 2/);
  });

  it('shows when the task has no mapped skills', () => {
    const text = review([]).nativeElement.textContent.replace(/\s+/g, ' ');
    expect(text).toContain('No skills are mapped to this task.');
    expect(text.match(/Additional skill/g)).toHaveLength(3);
  });

  it('requires every claim to be checked before signing off', async () => {
    const fixture = review([]);
    await fixture.whenStable();
    const dialog = fixture.nativeElement as HTMLElement;
    const button = dialog.querySelector<HTMLButtonElement>('button[mat-flat-button]');
    const checkboxes = dialog.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    expect(button.textContent).toContain('Sign off skills');
    expect(checkboxes).toHaveLength(3);
    checkboxes[0].click();
    checkboxes[1].click();
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    checkboxes[2].click();
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
    checkboxes[0].click();
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
  });
});
