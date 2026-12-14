import {Component, Input, OnChanges} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatButtonModule} from '@angular/material/button';
import {MatChipsModule} from '@angular/material/chips';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import type {Course} from 'src/app/api/models/course';
import type {Skill, SkillFramework} from 'src/app/api/models/skills';
import type {UnitDefinition} from 'src/app/api/models/unit-definition';

@Component({
  selector: 'f-student-claim-caps',
  imports: [
    FormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './student-claim-caps.component.html',
})
export class StudentClaimCapsComponent implements OnChanges {
  @Input({required: true}) curriculum!: Course | UnitDefinition;
  @Input({required: true}) frameworks!: SkillFramework[];

  ranks: number[] = [];
  skills: Skill[] = [];
  byId: Map<number, Skill> = new Map();
  query: Skill | string = '';
  cap: number | null = null;

  ngOnChanges(): void {
    this.query = '';
    this.cap = null;
    this.byId = new Map(
      this.frameworks.flatMap((framework) => framework.skills).map((skill) => [skill.id, skill]),
    );
    this.skills = this.frameworks
      .filter((framework) => !framework.archived)
      .flatMap((framework) => framework.skills)
      .filter((skill) => !skill.archived && skill.levels.length)
      .sort((a, b) => a.code.localeCompare(b.code));
    const ranks = new Set(this.skills.flatMap((skill) => skill.levels.map((level) => level.rank)));
    if (this.curriculum.studentClaimCap) {
      ranks.add(this.curriculum.studentClaimCap);
    }
    this.ranks = [...ranks].sort((a, b) => a - b);
  }

  get options(): Skill[] {
    const search = typeof this.query === 'string' ? this.query.trim().toLowerCase() : '';
    return this.skills.filter((skill) => this.displaySkill(skill).toLowerCase().includes(search));
  }

  displaySkill(skill: Skill | string | null): string {
    if (typeof skill === 'string') {
      return skill;
    }
    return skill ? skill.code + ' · ' + skill.name : '';
  }

  addCap(): void {
    const skill = this.query;
    if (typeof skill === 'string' || !this.cap) {
      return;
    }
    this.removeCap(skill.id);
    this.curriculum.studentSkillCaps.push({skill_id: skill.id, cap: this.cap});
    this.query = '';
    this.cap = null;
  }

  removeCap(skillId: number): void {
    this.curriculum.studentSkillCaps = this.curriculum.studentSkillCaps.filter(
      (item) => item.skill_id !== skillId,
    );
  }
}
