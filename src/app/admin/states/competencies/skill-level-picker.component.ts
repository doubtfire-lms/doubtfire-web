import {CommonModule} from '@angular/common';
import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatButtonModule} from '@angular/material/button';
import {MatChipsModule} from '@angular/material/chips';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {Skill, SkillLevel} from 'src/app/api/models/skills';

@Component({
  selector: 'f-skill-level-picker',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './skill-level-picker.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SkillLevelPickerComponent {
  @Input() skills: Skill[] = [];
  // Skill id -> level id, edited in place so the parent's save logic is unchanged.
  @Input() selection: Record<number, number | null> = {};
  // Skills listed first in the search: required ones, then suggested ones.
  @Input() requiredSkillIds: number[] = [];
  @Input() suggestedSkillIds: number[] = [];
  @Input() disabled = false;
  @Input() allowedLevelIds?: ReadonlySet<number>;
  @Input() showChips = true;
  @Output() selectionUpdated: EventEmitter<void> = new EventEmitter();

  query: string | Skill = '';
  skill?: Skill;
  levelId: number | null = null;

  get options(): Skill[] {
    const query = typeof this.query === 'string' ? this.query.trim().toLowerCase() : '';
    return this.skills
      .filter(
        (skill) =>
          !query ||
          skill.code.toLowerCase().includes(query) ||
          skill.name.toLowerCase().includes(query),
      )
      .sort((a, b) => this.priority(b, query) - this.priority(a, query))
      .slice(0, 50);
  }

  tagFor(skill: Skill): string | undefined {
    if (this.requiredSkillIds.includes(skill.id)) {
      return 'Unit specific';
    }
    return this.suggestedSkillIds.includes(skill.id) ? 'Course specific' : undefined;
  }

  private priority(skill: Skill, query: string): number {
    if (skill.code.toLowerCase() === query) {
      return 3;
    }
    if (this.requiredSkillIds.includes(skill.id)) {
      return 2;
    }
    return this.suggestedSkillIds.includes(skill.id) ? 1 : 0;
  }

  get chips(): {skill: Skill; level: SkillLevel}[] {
    return this.skills
      .map((skill) => ({
        skill,
        level: skill.levels.find((level) => level.id === this.selection[skill.id]),
      }))
      .filter((chip): chip is {skill: Skill; level: SkillLevel} => !!chip.level)
      .sort((a, b) => a.skill.code.localeCompare(b.skill.code));
  }

  displaySkill(skill?: Skill | string | null): string {
    if (typeof skill === 'string') {
      return skill;
    }
    return skill ? `${skill.code} · ${skill.name}` : '';
  }

  pickSkill(skill: Skill): void {
    if (this.disabled) {
      return;
    }
    this.skill = skill;
    this.levelId = this.selection[skill.id] ?? this.availableLevels[0]?.id ?? null;
  }

  get availableLevels(): SkillLevel[] {
    if (!this.skill) {
      return [];
    }
    const allowed = this.allowedLevelIds;
    return allowed ? this.skill.levels.filter((level) => allowed.has(level.id)) : this.skill.levels;
  }

  onQueryChange(value: string | Skill): void {
    if (typeof value === 'string') {
      this.skill = undefined;
      this.levelId = null;
    }
  }

  addLevel(): void {
    if (
      this.disabled ||
      !this.skill ||
      this.levelId === null ||
      !this.availableLevels.some((level) => level.id === this.levelId)
    ) {
      return;
    }
    this.selection[this.skill.id] = this.levelId;
    this.query = '';
    this.skill = undefined;
    this.levelId = null;
    this.selectionUpdated.emit();
  }

  remove(skill: Skill): void {
    if (this.disabled) {
      return;
    }
    delete this.selection[skill.id];
    this.selectionUpdated.emit();
  }
}
