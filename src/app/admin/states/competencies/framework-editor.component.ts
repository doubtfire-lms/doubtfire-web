import {CommonModule} from '@angular/common';
import {ChangeDetectionStrategy, Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatDialog} from '@angular/material/dialog';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {Skill, SkillFramework, SkillLevel} from 'src/app/api/models/skills';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {
  CompetencyItemDialogComponent,
  CompetencyItemDialogData,
} from './competency-item-dialog.component';
import {CurriculumCsvComponent} from './curriculum-csv.component';

@Component({
  selector: 'f-framework-editor',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    CurriculumCsvComponent,
  ],
  templateUrl: './framework-editor.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class FrameworkEditorComponent implements OnInit {
  @Output() catalogChanged: EventEmitter<void> = new EventEmitter();

  frameworks: SkillFramework[] = [];
  frameworkId?: number;
  skillId?: number;
  levelId?: number;
  skillFilter = '';
  error = '';

  constructor(
    private competencies: CompetencyService,
    private dialog: MatDialog,
  ) {}

  ngOnInit(): void {
    this.reload();
  }

  get selectedFramework(): SkillFramework | undefined {
    return this.frameworks.find((item) => item.id === this.frameworkId);
  }

  get skills(): Skill[] {
    const filter = this.skillFilter.trim().toLowerCase();
    const skills = this.selectedFramework?.skills ?? [];
    if (!filter) {
      return skills;
    }
    return skills.filter(
      (skill) =>
        skill.code.toLowerCase().includes(filter) || skill.name.toLowerCase().includes(filter),
    );
  }

  get selectedSkill(): Skill | undefined {
    return this.selectedFramework?.skills.find((item) => item.id === this.skillId);
  }

  get levels(): SkillLevel[] {
    return [...(this.selectedSkill?.levels ?? [])].sort((a, b) => a.rank - b.rank);
  }

  get selectedLevel(): SkillLevel | undefined {
    return this.levels.find((item) => item.id === this.levelId);
  }

  get levelCount(): number {
    return (this.selectedFramework?.skills ?? []).reduce(
      (total, skill) => total + skill.levels.length,
      0,
    );
  }

  reload(): void {
    this.error = '';
    this.competencies.frameworks().subscribe({
      next: (frameworks) => (this.frameworks = frameworks),
      error: () => (this.error = 'Could not load frameworks.'),
    });
  }

  onImport(): void {
    this.catalogChanged.emit();
    this.reload();
  }

  selectFramework(framework: SkillFramework): void {
    if (this.frameworkId !== framework.id) {
      this.skillFilter = '';
    }
    this.frameworkId = framework.id;
    this.skillId = undefined;
    this.levelId = undefined;
  }

  selectSkill(skill: Skill): void {
    this.skillId = skill.id;
    this.levelId = undefined;
  }

  selectLevel(level: SkillLevel): void {
    this.levelId = level.id;
  }

  editFramework(framework?: SkillFramework): void {
    this.openDialog(
      {
        kind: 'framework',
        item: framework ?? new SkillFramework(),
      },
      (saved: SkillFramework) => this.selectFramework(saved),
    );
  }

  editSkill(skill?: Skill): void {
    if (!this.frameworkId) {
      return;
    }
    this.openDialog(
      {
        kind: 'skill',
        parentId: this.frameworkId,
        item: skill ?? new Skill(),
      },
      (saved: Skill) => this.selectSkill(saved),
    );
  }

  editLevel(level?: SkillLevel): void {
    if (!this.skillId) {
      return;
    }
    const nextRank = Math.max(0, ...this.levels.map((item) => item.rank)) + 1;
    this.openDialog(
      {
        kind: 'level',
        parentId: this.skillId,
        item: level ?? Object.assign(new SkillLevel(), {rank: nextRank}),
      },
      (saved: SkillLevel) => this.selectLevel(saved),
    );
  }

  private openDialog<T>(data: CompetencyItemDialogData, onSaved: (saved: T) => void): void {
    this.dialog
      .open(CompetencyItemDialogComponent, {data, width: '560px'})
      .afterClosed()
      .subscribe((saved?: T) => {
        if (saved) {
          onSaved(saved);
          this.catalogChanged.emit();
          this.reload();
        }
      });
  }
}
