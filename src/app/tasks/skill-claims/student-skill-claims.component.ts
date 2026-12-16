import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Input,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {forkJoin} from 'rxjs';
import {SkillLevelPickerComponent} from 'src/app/admin/states/competencies/skill-level-picker.component';
import {Skill, SkillFramework, SkillLevel} from 'src/app/api/models/skills';
import type {StudentSkillClaim, Task} from 'src/app/api/models/task';
import {CompetencyService} from 'src/app/api/services/competency.service';

@Component({
  selector: 'f-student-skill-claims',
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    SkillLevelPickerComponent,
  ],
  templateUrl: './student-skill-claims.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class StudentSkillClaimsComponent implements OnInit {
  @Input({required: true}) task!: Task;
  private readonly competencies = inject(CompetencyService);
  private readonly destroyRef = inject(DestroyRef);
  skills: Skill[] = [];
  mappings: SkillLevel[] = [];
  unitSkillIds: number[] = [];
  courseSkillIds: number[] = [];
  allowedLevelIds: Set<number> = new Set();
  selection: Record<number, number> = {};
  explanations: Record<number, string> = {};
  selected: SkillLevel[] = [];
  previousClaims: Map<number, string> = new Map();
  verifiedLevelIds: Set<number> = new Set();
  feedbackAvailable = true;
  unavailableLevels: SkillLevel[] = [];
  readonly loading = signal(true);
  failed = false;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.failed = false;
    forkJoin({
      frameworks: this.competencies.frameworks(),
      options: this.competencies.studentClaimOptions(this.task.project.id, this.task.definition.id),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({frameworks, options}) => {
          this.feedbackAvailable = options.feedbackAvailable;
          if (!this.feedbackAvailable) {
            this.loading.set(false);
            return;
          }
          this.verifiedLevelIds = new Set(
            options.previousClaims
              .filter((claim) => claim.verified_at)
              .map((claim) => claim.skill_level_id),
          );
          this.mappings = options.mappings;
          this.unitSkillIds = options.unitSkillIds;
          this.courseSkillIds = options.courseSkillIds;
          this.allowedLevelIds = options.allowedLevelIds;
          this.skills = frameworks
            .filter((framework) => !framework.archived)
            .flatMap((framework) => framework.skills)
            .filter(
              (skill) =>
                !skill.archived && skill.levels.some((level) => this.allowedLevelIds.has(level.id)),
            );
          this.prefillClaims(options.previousClaims, frameworks);
          this.loading.set(false);
        },
        error: () => {
          this.failed = true;
          this.loading.set(false);
        },
      });
  }

  private prefillClaims(claims: StudentSkillClaim[], frameworks: SkillFramework[]): void {
    this.selection = {};
    this.explanations = {};
    this.unavailableLevels = [];
    this.previousClaims = new Map(
      claims.map((claim) => [claim.skill_level_id, claim.justification]),
    );
    if (this.previousClaims.size) {
      const previousLevels = frameworks
        .flatMap((framework) => framework.skills)
        .flatMap((skill) => skill.levels)
        .filter((level) => this.previousClaims.has(level.id));
      for (const level of previousLevels) {
        if (this.allowedLevelIds.has(level.id)) {
          this.selection[level.skillId] = level.id;
          this.explanations[level.id] = this.previousClaims.get(level.id);
        } else {
          this.unavailableLevels.push(level);
        }
      }
    }
    this.updateSelection();
  }

  updateSelection(): void {
    this.selected = this.skills.flatMap((skill) =>
      skill.levels.filter(
        (level) => this.allowedLevelIds.has(level.id) && this.selection[skill.id] === level.id,
      ),
    );
  }

  remove(level: SkillLevel): void {
    delete this.selection[level.skillId];
    this.updateSelection();
  }

  get valid(): boolean {
    return (
      !this.loading() &&
      !this.failed &&
      this.selected.every((level) => !!this.explanations[level.id]?.trim())
    );
  }

  get hasChanges(): boolean {
    return (
      this.selected.length !== this.previousClaims.size ||
      this.selected.some(
        (level) => this.previousClaims.get(level.id) !== this.explanations[level.id]?.trim(),
      )
    );
  }

  isSignedOff(level: SkillLevel): boolean {
    return (
      this.verifiedLevelIds.has(level.id) &&
      this.previousClaims.get(level.id) === this.explanations[level.id]?.trim()
    );
  }

  get claims(): StudentSkillClaim[] {
    return this.selected.map((level) => ({
      skill_level_id: level.id,
      justification: this.explanations[level.id]?.trim(),
    }));
  }
}
