import {Component, computed, inject, input} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialog, MatDialogModule} from '@angular/material/dialog';
import {MatTooltipModule} from '@angular/material/tooltip';
import type {SkillLevel} from 'src/app/api/models/skills';
import type {SkillStamp} from './skill-overview';

interface SkillDetails {
  level: SkillLevel;
  context: string;
  detail: string;
  state?: SkillStamp['state'];
  earlierMapping?: boolean;
  justification?: string;
}

@Component({
  imports: [MatButtonModule, MatDialogModule],
  templateUrl: './skill-details-dialog.component.html',
})
export class SkillDetailsDialogComponent {
  readonly details = inject<SkillDetails>(MAT_DIALOG_DATA);

  static open(dialog: MatDialog, data: SkillDetails): void {
    dialog.open(SkillDetailsDialogComponent, {data, width: '32rem', maxWidth: '92vw'});
  }
}

@Component({
  selector: 'f-skill-stamp',
  imports: [MatTooltipModule],
  templateUrl: './skill-stamp.component.html',
  styleUrls: ['./skill-stamp.component.scss'],
})
export class SkillStampComponent {
  private readonly dialog = inject(MatDialog);
  readonly stamp = input.required<SkillStamp>();
  readonly context = input.required<string>();
  readonly justification = input<string>();
  readonly compact = input(false);
  readonly detail = computed(() => {
    const {state, detail} = this.stamp();
    return (
      detail ??
      {
        mapped: 'No evidence submitted',
        submitted: 'Submitted, awaiting completion',
        verified: 'Signed off',
        endorsed: 'Evidence endorsed',
      }[state]
    );
  });
  readonly label = computed(() => {
    const {level} = this.stamp();
    return [this.context(), level.skillCode, level.name, this.detail()].join(' · ');
  });

  open(): void {
    SkillDetailsDialogComponent.open(this.dialog, {
      ...this.stamp(),
      context: this.context(),
      detail: this.detail(),
      justification: this.justification(),
    });
  }
}
