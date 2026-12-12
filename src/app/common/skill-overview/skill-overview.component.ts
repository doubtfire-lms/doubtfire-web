import {Component, TemplateRef, ViewChild, input, signal} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {SkillLevel} from 'src/app/api/models/skills';
import {SkillColumn, SkillRow, SkillStamp} from './skill-overview';

interface SkillDetails {
  level: SkillLevel;
  context: string;
  detail: string;
  state?: SkillStamp['state'];
  earlierMapping?: boolean;
}

@Component({
  selector: 'f-skill-overview',
  standalone: false,
  host: {class: 'block'},
  templateUrl: './skill-overview.component.html',
  styleUrls: ['./skill-overview.component.scss'],
})
export class SkillOverviewComponent {
  @ViewChild('detailsDialog') detailsDialog: TemplateRef<unknown>;

  readonly columns = input.required<SkillColumn[]>();
  readonly rows = input.required<SkillRow[]>();
  readonly acrossUnits = input(false);
  readonly selected = signal<SkillDetails | null>(null);

  constructor(private dialog: MatDialog) {}

  evidenceLabel(stamp: SkillStamp): string {
    if (stamp.detail) {
      return stamp.detail;
    }
    switch (stamp.state) {
      case 'endorsed':
        return 'Evidence endorsed';
      case 'submitted':
        return 'Submitted, awaiting completion';
      case 'mapped':
        return 'No evidence submitted';
    }
  }

  openSummary(summary: NonNullable<SkillColumn['summary']>): void {
    this.openDetails({
      level: summary.level,
      context: summary.label,
      detail: summary.detail,
      state: summary.met ? 'endorsed' : this.acrossUnits() ? 'submitted' : undefined,
    });
  }

  openStamp(row: SkillRow, stamp: SkillStamp): void {
    this.openDetails({
      level: stamp.level,
      context: this.acrossUnits()
        ? [row.label, row.title, row.subtitle].filter(Boolean).join(' · ')
        : row.label + ' task skill',
      detail: this.evidenceLabel(stamp),
      state: stamp.state,
      earlierMapping: stamp.earlierMapping,
    });
  }

  private openDetails(details: SkillDetails): void {
    this.selected.set(details);
    this.dialog.open(this.detailsDialog, {width: '32rem', maxWidth: '92vw'});
  }
}
