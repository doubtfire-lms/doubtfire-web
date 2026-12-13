import {Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MAT_DIALOG_DATA, MatDialogModule} from '@angular/material/dialog';
import type {SkillLevel} from 'src/app/api/models/skills';
import type {SubmittedSkillClaim, Task} from 'src/app/api/models/task';
import {StudentSkillClaimsComponent} from './student-skill-claims.component';

@Component({
  imports: [MatDialogModule, MatButtonModule, StudentSkillClaimsComponent],
  templateUrl: './submit-skill-claims-dialog.component.html',
})
export class SubmitSkillClaimsDialogComponent {
  readonly task = inject<Task>(MAT_DIALOG_DATA);
}

@Component({
  imports: [FormsModule, MatDialogModule, MatButtonModule, MatCheckboxModule],
  templateUrl: './skill-claims-dialog.component.html',
})
export class ReviewSkillClaimsDialogComponent {
  readonly data = inject<{
    claims: SubmittedSkillClaim[];
    mappings: SkillLevel[];
    taskName: string;
  }>(MAT_DIALOG_DATA);
  readonly mappedRanks = new Map(this.data.mappings.map((level) => [level.skillId, level.rank]));
  readonly checked: Record<number, boolean> = {};
  readonly ids = this.data.claims.map((claim) => claim.id);

  get ready(): boolean {
    return this.ids.length > 0 && this.ids.every((id) => this.checked[id]);
  }
}
