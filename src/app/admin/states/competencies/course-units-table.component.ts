import {CommonModule} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatMenuModule} from '@angular/material/menu';
import {MatSelectModule} from '@angular/material/select';
import {MatTableModule} from '@angular/material/table';
import {MatTooltipModule} from '@angular/material/tooltip';
import {RouterLink} from '@angular/router';
import {Observable} from 'rxjs';
import {Course} from 'src/app/api/models/course';
import {CourseUnitGroup} from 'src/app/api/models/course-unit-group';
import {Skill, SkillFramework, SkillLevel} from 'src/app/api/models/skills';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import {CompetencyService} from 'src/app/api/services/competency.service';

interface GroupRow {
  kind: 'group';
  group: CourseUnitGroup | null;
  unitCount: number;
}

interface UnitRow {
  kind: 'unit';
  definition: UnitDefinition;
  groupId: number | null;
  levels: Record<number, SkillLevel>;
  sharedWith: string[];
}

type Row = GroupRow | UnitRow;

interface Coverage {
  highest: number;
  state: 'met' | 'electives' | 'short' | 'none';
  hint: string;
}

@Component({
  selector: 'f-course-units-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatSelectModule,
    MatTableModule,
    MatTooltipModule,
    RouterLink,
  ],
  templateUrl: './course-units-table.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class CourseUnitsTableComponent implements OnChanges {
  @Input({required: true}) course!: Course;
  @Input() frameworks: SkillFramework[] = [];
  @Input() unitDefinitions: UnitDefinition[] = [];
  @Input() savingSkillLevel = false;
  @Output() courseChange: EventEmitter<Course> = new EventEmitter();
  @Output() unitSkillLevelChange: EventEmitter<{
    definition: UnitDefinition;
    skillId: number;
    levelId: number | null;
  }> = new EventEmitter();

  rows: Row[] = [];
  skillColumns: SkillLevel[] = [];
  displayedColumns: string[] = [];
  coverage: Record<number, Coverage> = {};
  skillsById: Map<number, Skill> = new Map();

  unitQuery: string | UnitDefinition = '';
  unitOptions: UnitDefinition[] = [];
  newUnitGroupId: number | null = null;
  newGroupName = '';
  newGroupMin = 1;
  editingGroupId: number | null = null;
  editGroupName = '';
  editGroupMin = 1;
  busy = false;
  error = '';

  constructor(private competencies: CompetencyService) {}

  isGroup = (_: number, row: Row): boolean => row.kind === 'group';
  isUnit = (_: number, row: Row): boolean => row.kind === 'unit';
  displayUnit = (definition?: UnitDefinition | string): string =>
    typeof definition === 'object' && definition ? `${definition.code} · ${definition.name}` : '';

  get selectedUnit(): UnitDefinition | null {
    return typeof this.unitQuery === 'object' ? this.unitQuery : null;
  }

  ngOnChanges(): void {
    this.skillsById = new Map(
      this.frameworks.flatMap((framework) => framework.skills.map((skill) => [skill.id, skill])),
    );
    this.skillColumns = [...this.course.requiredSkills].sort((a, b) =>
      (a.skillCode ?? '').localeCompare(b.skillCode ?? ''),
    );
    this.displayedColumns = [
      'unit',
      ...this.skillColumns.map((skill) => this.skillColumn(skill)),
      'actions',
    ];
    this.rebuildRows();
    this.filterUnits();
  }

  skillColumn(target: SkillLevel): string {
    return `skill-${target.skillId}`;
  }

  levelsFor(skillId: number): SkillLevel[] {
    return this.skillsById.get(skillId)?.levels ?? [];
  }

  groupLabel(groupId: number | null): string {
    const group = this.course.unitGroups.find((item) => item.id === groupId);
    return group ? `${group.name} (choose ${group.minUnits})` : 'Core';
  }

  filterUnits(): void {
    const used = new Set(this.course.units.map((unit) => unit.unitDefinitionId));
    const query = typeof this.unitQuery === 'string' ? this.unitQuery.trim().toLowerCase() : '';
    this.unitOptions = this.unitDefinitions
      .filter((definition) => !used.has(definition.id!))
      .filter(
        (definition) =>
          !query ||
          definition.code.toLowerCase().includes(query) ||
          definition.name.toLowerCase().includes(query),
      )
      .slice(0, 50);
  }

  addUnit(): void {
    const definition = this.selectedUnit;
    if (!definition?.id) {
      return;
    }
    this.runCourse(
      this.competencies.placeCourseUnit(this.course.id!, definition.id, this.newUnitGroupId),
      () => (this.unitQuery = ''),
    );
  }

  moveUnit(row: UnitRow, groupId: number | null): void {
    this.runCourse(this.competencies.placeCourseUnit(this.course.id!, row.definition.id!, groupId));
  }

  removeUnit(row: UnitRow): void {
    this.runCourse(this.competencies.removeCourseUnit(this.course.id!, row.definition.id!));
  }

  addGroup(): void {
    const name = this.newGroupName.trim();
    if (!name) {
      this.error = 'Enter a group name.';
      return;
    }
    this.runCourse(
      this.competencies.addUnitGroup(this.course.id!, name, Math.max(1, this.newGroupMin)),
      () => {
        this.newGroupName = '';
        this.newGroupMin = 1;
      },
    );
  }

  startEditGroup(group: CourseUnitGroup): void {
    this.editingGroupId = group.id;
    this.editGroupName = group.name;
    this.editGroupMin = group.minUnits;
  }

  saveGroup(group: CourseUnitGroup): void {
    const name = this.editGroupName.trim();
    if (!name) {
      this.error = 'Enter a group name.';
      return;
    }
    this.runCourse(
      this.competencies.updateUnitGroup(
        this.course.id!,
        Object.assign(new CourseUnitGroup(), {
          id: group.id,
          name,
          minUnits: Math.max(1, this.editGroupMin),
        }),
      ),
      () => (this.editingGroupId = null),
    );
  }

  deleteGroup(group: CourseUnitGroup): void {
    this.runCourse(this.competencies.deleteUnitGroup(this.course.id!, group.id));
  }

  setLevel(row: UnitRow, skillId: number, levelId: number | null): void {
    this.unitSkillLevelChange.emit({definition: row.definition, skillId, levelId});
  }

  private runCourse(request: Observable<Course>, done?: () => void): void {
    this.busy = true;
    this.error = '';
    request.subscribe({
      next: (saved) => {
        this.busy = false;
        done?.();
        this.courseChange.emit(saved);
      },
      error: () => {
        this.busy = false;
        this.error = 'Could not update the course units.';
      },
    });
  }

  private rebuildRows(): void {
    const definitions = new Map(this.unitDefinitions.map((item) => [item.id!, item]));
    const unitRows: UnitRow[] = this.course.units
      .map((unit) => {
        const definition = definitions.get(unit.unitDefinitionId);
        if (!definition) {
          return null;
        }
        return {
          kind: 'unit' as const,
          definition,
          groupId: unit.courseUnitGroupId,
          levels: Object.fromEntries(
            definition.requiredSkills.map((level) => [level.skillId, level]),
          ),
          sharedWith: definition.courses
            .filter((other) => other.id !== this.course.id)
            .map((other) => other.code),
        };
      })
      .filter((row): row is UnitRow => !!row)
      .sort((a, b) => a.definition.code.localeCompare(b.definition.code));

    const sections: (CourseUnitGroup | null)[] = [null, ...this.course.unitGroups];
    this.rows = sections.flatMap((group) => {
      const members = unitRows.filter((row) => row.groupId === (group?.id ?? null));
      return [{kind: 'group' as const, group, unitCount: members.length}, ...members];
    });
    this.coverage = Object.fromEntries(
      this.skillColumns.map((target) => [target.skillId, this.coverageFor(target, unitRows)]),
    );
  }

  private coverageFor(target: SkillLevel, rows: UnitRow[]): Coverage {
    const rank = (row: UnitRow) => row.levels[target.skillId]?.rank ?? 0;
    const highest = Math.max(0, ...rows.map(rank));
    const core = Math.max(0, ...rows.filter((row) => row.groupId === null).map(rank));
    if (!highest) {
      return {highest, state: 'none', hint: `No unit teaches ${target.skillCode}.`};
    }
    if (core >= target.rank) {
      return {highest, state: 'met', hint: `A core unit reaches level ${target.rank}.`};
    }
    if (highest < target.rank) {
      return {highest, state: 'short', hint: `No unit reaches the level ${target.rank} target.`};
    }

    const requiredGroup = this.course.unitGroups.find((group) => {
      const members = rows.filter((row) => row.groupId === group.id);
      // A valid selection must include a unit reaching the target if too few units fall below it.
      return (
        members.length >= group.minUnits &&
        members.filter((row) => rank(row) < target.rank).length < group.minUnits
      );
    });
    if (requiredGroup) {
      return {
        highest,
        state: 'met',
        hint: `Every valid selection from ${requiredGroup.name} includes a unit that reaches level ${target.rank}.`,
      };
    }

    return {
      highest,
      state: 'electives',
      hint: `Reaching level ${target.rank} depends on which electives students choose.`,
    };
  }
}
