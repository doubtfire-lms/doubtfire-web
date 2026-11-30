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
import {
  CompetencyService,
  CourseDto,
  CourseUnitGroupDto,
  FrameworkDto,
  SkillDto,
  SkillLevelDto,
  UnitDefinitionDto,
} from 'src/app/api/services/competency.service';

interface GroupRow {
  kind: 'group';
  group: CourseUnitGroupDto | null;
  unitCount: number;
}

interface UnitRow {
  kind: 'unit';
  definition: UnitDefinitionDto;
  groupId: number | null;
  levels: Record<number, SkillLevelDto>;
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
  @Input({required: true}) course!: CourseDto;
  @Input() courses: CourseDto[] = [];
  @Input() frameworks: FrameworkDto[] = [];
  @Input() unitDefinitions: UnitDefinitionDto[] = [];
  @Output() courseChange: EventEmitter<CourseDto> = new EventEmitter();
  @Output() unitDefinitionChange: EventEmitter<UnitDefinitionDto> = new EventEmitter();

  rows: Row[] = [];
  skillColumns: SkillLevelDto[] = [];
  displayedColumns: string[] = [];
  coverage: Record<number, Coverage> = {};
  skillsById: Map<number, SkillDto> = new Map();

  unitQuery: string | UnitDefinitionDto = '';
  unitOptions: UnitDefinitionDto[] = [];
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
  displayUnit = (definition?: UnitDefinitionDto | string): string =>
    typeof definition === 'object' && definition ? `${definition.code} · ${definition.name}` : '';

  get selectedUnit(): UnitDefinitionDto | null {
    return typeof this.unitQuery === 'object' ? this.unitQuery : null;
  }

  ngOnChanges(): void {
    this.skillsById = new Map(
      this.frameworks.flatMap((framework) => framework.skills.map((skill) => [skill.id, skill])),
    );
    this.skillColumns = [...this.course.required_skills].sort((a, b) =>
      (a.skill_code ?? '').localeCompare(b.skill_code ?? ''),
    );
    this.displayedColumns = [
      'unit',
      ...this.skillColumns.map((skill) => this.skillColumn(skill)),
      'actions',
    ];
    this.rebuildRows();
    this.filterUnits();
  }

  skillColumn(target: SkillLevelDto): string {
    return `skill-${target.skill_id}`;
  }

  levelsFor(skillId: number): SkillLevelDto[] {
    return this.skillsById.get(skillId)?.levels ?? [];
  }

  groupLabel(groupId: number | null): string {
    const group = this.course.unit_groups.find((item) => item.id === groupId);
    return group ? `${group.name} (choose ${group.min_units})` : 'Core';
  }

  filterUnits(): void {
    const used = new Set(this.course.units.map((unit) => unit.unit_definition_id));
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

  startEditGroup(group: CourseUnitGroupDto): void {
    this.editingGroupId = group.id;
    this.editGroupName = group.name;
    this.editGroupMin = group.min_units;
  }

  saveGroup(group: CourseUnitGroupDto): void {
    const name = this.editGroupName.trim();
    if (!name) {
      this.error = 'Enter a group name.';
      return;
    }
    this.runCourse(
      this.competencies.updateUnitGroup(this.course.id!, {
        id: group.id,
        name,
        min_units: Math.max(1, this.editGroupMin),
      }),
      () => (this.editingGroupId = null),
    );
  }

  deleteGroup(group: CourseUnitGroupDto): void {
    this.runCourse(this.competencies.deleteUnitGroup(this.course.id!, group.id));
  }

  setLevel(row: UnitRow, skillId: number, levelId: number | null): void {
    this.busy = true;
    this.error = '';
    this.competencies.setUnitSkillLevel(row.definition.id!, skillId, levelId).subscribe({
      next: (saved) => {
        this.busy = false;
        this.unitDefinitionChange.emit(saved);
      },
      error: () => {
        this.busy = false;
        this.error = `Could not update ${row.definition.code}.`;
      },
    });
  }

  private runCourse(request: Observable<CourseDto>, done?: () => void): void {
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
        const definition = definitions.get(unit.unit_definition_id);
        if (!definition) {
          return null;
        }
        return {
          kind: 'unit' as const,
          definition,
          groupId: unit.course_unit_group_id,
          levels: Object.fromEntries(
            definition.required_skills.map((level) => [level.skill_id, level]),
          ),
          sharedWith: this.courses
            .filter(
              (other) =>
                other.id !== this.course.id &&
                other.units.some((item) => item.unit_definition_id === definition.id),
            )
            .map((other) => other.code),
        };
      })
      .filter((row): row is UnitRow => !!row)
      .sort((a, b) => a.definition.code.localeCompare(b.definition.code));

    const sections: (CourseUnitGroupDto | null)[] = [null, ...this.course.unit_groups];
    this.rows = sections.flatMap((group) => {
      const members = unitRows.filter((row) => row.groupId === (group?.id ?? null));
      return [{kind: 'group' as const, group, unitCount: members.length}, ...members];
    });
    this.coverage = Object.fromEntries(
      this.skillColumns.map((target) => [target.skill_id, this.coverageFor(target, unitRows)]),
    );
  }

  // Electives may be skipped, so a target only reached by them is flagged separately.
  private coverageFor(target: SkillLevelDto, rows: UnitRow[]): Coverage {
    const rank = (row: UnitRow) => row.levels[target.skill_id]?.rank ?? 0;
    const highest = Math.max(0, ...rows.map(rank));
    const core = Math.max(0, ...rows.filter((row) => row.groupId === null).map(rank));
    if (!highest) {
      return {highest, state: 'none', hint: `No unit teaches ${target.skill_code}.`};
    }
    if (core >= target.rank) {
      return {highest, state: 'met', hint: `A core unit reaches level ${target.rank}.`};
    }
    if (highest >= target.rank) {
      return {
        highest,
        state: 'electives',
        hint: `Only elective units reach level ${target.rank}; students may skip them.`,
      };
    }
    return {highest, state: 'short', hint: `No unit reaches the level ${target.rank} target.`};
  }
}
