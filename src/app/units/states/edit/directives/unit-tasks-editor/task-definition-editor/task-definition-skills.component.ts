import {CommonModule} from '@angular/common';
import {ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {Subscription, finalize, forkJoin} from 'rxjs';
import {SkillLevelPickerComponent} from 'src/app/admin/states/competencies/skill-level-picker.component';
import {Skill, SkillFramework, SkillLevel, SkillSuggestion} from 'src/app/api/models/skills';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {CompetencyService} from 'src/app/api/services/competency.service';

class TaskSkills {
  selectedLevels: Record<number, number | null>;
  savedLevels: Record<number, number | null>;
  error = '';
  message = '';

  constructor(
    readonly unitId: number,
    readonly taskId: number,
    readonly frameworks: SkillFramework[],
    readonly suggestions: SkillSuggestion[],
    mappings: SkillLevel[],
  ) {
    this.setMappings(mappings);
  }

  setMappings(mappings: SkillLevel[]): void {
    this.savedLevels = Object.fromEntries(mappings.map((level) => [level.skillId, level.id]));
    this.selectedLevels = {...this.savedLevels};
  }

  get skills(): Skill[] {
    return this.frameworks.flatMap((framework) =>
      framework.skills.filter(
        (skill) => !!this.selectedLevels[skill.id] || (!framework.archived && !skill.archived),
      ),
    );
  }

  get requiredSkillIds(): number[] {
    return this.suggestions
      .filter((level) => level.source === 'unit_definition')
      .map((level) => level.skillId);
  }

  get suggestedSkillIds(): number[] {
    return this.suggestions
      .filter((level) => level.source !== 'unit_definition')
      .map((level) => level.skillId);
  }
}

@Component({
  selector: 'f-task-definition-skills',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    SkillLevelPickerComponent,
  ],
  templateUrl: './task-definition-skills.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class TaskDefinitionSkillsComponent implements OnChanges, OnDestroy {
  @Input() taskDefinition: TaskDefinition | null;
  editor?: TaskSkills;
  loadFailed = false;
  private loadRequest?: Subscription;
  private readonly pendingSaves: Set<number> = new Set();

  constructor(private competencies: CompetencyService) {}

  ngOnChanges(): void {
    this.load();
  }

  ngOnDestroy(): void {
    this.loadRequest?.unsubscribe();
  }

  get saving(): boolean {
    return this.pendingSaves.has(this.taskDefinition?.id);
  }

  load(): void {
    this.loadRequest?.unsubscribe();
    this.loadFailed = false;
    this.editor = undefined;
    // Returning to a task during its autosave must not load the old server values.
    if (!this.taskDefinition?.id || this.saving) {
      return;
    }

    const {id, unit} = this.taskDefinition;
    this.loadRequest = forkJoin({
      frameworks: this.competencies.frameworks(),
      suggestions: this.competencies.suggestions(unit.id),
      mappings: this.competencies.taskMappings(unit.id, id),
    }).subscribe({
      next: ({frameworks, suggestions, mappings}) => {
        this.editor = new TaskSkills(unit.id, id, frameworks, suggestions, mappings);
      },
      error: () => (this.loadFailed = true),
    });
  }

  saveMappings(): void {
    const editor = this.editor;
    if (!editor || this.saving || editor.taskId !== this.taskDefinition?.id) {
      return;
    }
    editor.error = '';
    editor.message = '';
    const ids = Object.values(editor.selectedLevels).filter((id): id is number => id !== null);
    this.pendingSaves.add(editor.taskId);
    this.competencies
      .saveTaskMappings(editor.unitId, editor.taskId, ids)
      .pipe(
        finalize(() => {
          this.pendingSaves.delete(editor.taskId);
          if (this.taskDefinition?.id === editor.taskId) {
            this.editor = editor;
          }
        }),
      )
      .subscribe({
        next: (mappings) => {
          editor.setMappings(mappings);
          editor.message = 'Task skills saved.';
        },
        error: () => {
          editor.selectedLevels = {...editor.savedLevels};
          editor.error = 'Could not save task skills. The change was reverted. Please try again.';
        },
      });
  }

  saveStudentSelectionFlag(): void {
    const editor = this.editor;
    if (!editor || editor.taskId !== this.taskDefinition?.id) {
      return;
    }
    this.taskDefinition.save().subscribe({
      next: () => (editor.message = 'Task option saved.'),
      error: () => (editor.error = 'Could not save task option.'),
    });
  }
}
