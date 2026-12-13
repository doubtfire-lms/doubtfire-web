import {Component, input} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {SkillColumn, SkillRow} from './skill-overview';
import {SkillDetailsDialogComponent} from './skill-stamp.component';

@Component({
  selector: 'f-skill-overview',
  standalone: false,
  host: {class: 'block'},
  templateUrl: './skill-overview.component.html',
  styleUrls: ['./skill-overview.component.scss'],
})
export class SkillOverviewComponent {
  readonly columns = input.required<SkillColumn[]>();
  readonly rows = input.required<SkillRow[]>();
  readonly acrossUnits = input(false);

  constructor(private dialog: MatDialog) {}

  openSummary(summary: NonNullable<SkillColumn['summary']>): void {
    SkillDetailsDialogComponent.open(this.dialog, {
      level: summary.level,
      context: summary.label,
      detail: summary.detail,
      state: summary.met ? 'endorsed' : this.acrossUnits() ? 'submitted' : undefined,
    });
  }
}
