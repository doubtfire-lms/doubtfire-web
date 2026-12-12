import {Component, OnInit, computed, signal} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {Project, Task} from 'src/app/api/models/doubtfire-model';
import {ProjectSkillProgress} from 'src/app/api/models/skills';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {
  SkillColumn,
  SkillRow,
  SkillStamp,
  addSkillStamp,
  skillMeter,
} from 'src/app/common/skill-overview/skill-overview';

type SkillTask = ProjectSkillProgress['tasks'][number];

@Component({
  selector: 'f-project-skills',
  standalone: false,
  templateUrl: './project-skills.component.html',
})
export class ProjectSkillsComponent implements OnInit {
  projectId: number;
  project: Project;
  progress = signal<ProjectSkillProgress | null>(null);
  error = signal('');
  showTasksAboveTargetGrade = signal(false);
  hasHiddenAboveTargetTasks = computed(() =>
    (this.progress()?.tasks ?? []).some(
      (task) => this.taskGradeFor(task) > this.project.targetGrade && !task.evidence.length,
    ),
  );
  visibleTasks = computed<SkillTask[]>(() =>
    (this.progress()?.tasks ?? []).filter(
      (task) =>
        this.taskGradeFor(task) <= this.project.targetGrade ||
        task.evidence.length > 0 ||
        this.showTasksAboveTargetGrade(),
    ),
  );
  ringTasks = computed<SkillTask[]>(() =>
    (this.progress()?.tasks ?? []).filter(
      (task) => this.taskGradeFor(task) <= this.project.targetGrade,
    ),
  );
  readonly columns = computed<SkillColumn[]>(() => {
    const columns: Map<number, SkillColumn> = new Map();
    for (const level of this.progress()?.unitDefinition?.requiredSkills ?? []) {
      const met = this.hasEndorsedEvidenceAtLevel(level.skillId, level.rank);
      columns.set(level.skillId, {
        skillId: level.skillId,
        code: level.skillCode,
        name: level.skillName,
        summary: {
          level,
          label: 'Unit target',
          met,
          detail: met
            ? 'Endorsed task evidence at or above this level'
            : 'No endorsed task evidence at or above this level yet',
          meter: this.meterFor(level.skillId),
        },
      });
    }
    for (const task of this.visibleTasks()) {
      for (const level of [...task.skills, ...task.evidence]) {
        if (!columns.has(level.skillId)) {
          columns.set(level.skillId, {
            skillId: level.skillId,
            code: level.skillCode ?? '',
            name: level.skillName ?? '',
          });
        }
      }
    }
    return [...columns.values()];
  });

  constructor(
    private route: ActivatedRoute,
    private competencies: CompetencyService,
  ) {
    this.projectId = Number(this.route.parent?.snapshot.paramMap.get('projectId'));
    this.project = this.route.parent?.snapshot.data.project as Project;
  }

  ngOnInit(): void {
    this.competencies.progress(this.projectId).subscribe({
      next: (progress) => {
        if (!Array.isArray(progress?.tasks)) {
          this.error.set('The skills response was empty. Please reload the page.');
          return;
        }
        this.progress.set(progress);
      },
      error: () => this.error.set('Could not load skills for this unit.'),
    });
  }

  sortedTasks = computed<SkillTask[]>(() => {
    const tasks = this.visibleTasks().slice();

    this.project?.calcTopTasks();
    return tasks.sort(
      (left, right) =>
        this.defaultSortWeightFor(left) - this.defaultSortWeightFor(right) ||
        this.taskSequenceFor(left) - this.taskSequenceFor(right),
    );
  });

  readonly rows = computed<SkillRow[]>(() =>
    this.sortedTasks().map((task) => {
      const stamps: Map<number, SkillStamp[]> = new Map();
      const evidence = new Map(task.evidence.map((row) => [row.id, row]));
      for (const level of task.skills) {
        const row = evidence.get(level.id);
        addSkillStamp(stamps, {
          level,
          state: row?.endorsedAt ? 'endorsed' : row ? 'submitted' : 'mapped',
        });
        evidence.delete(level.id);
      }
      for (const level of evidence.values()) {
        addSkillStamp(stamps, {
          level,
          state: level.endorsedAt ? 'endorsed' : 'submitted',
          earlierMapping: true,
        });
      }
      return {
        id: task.taskDefinitionId,
        label: task.abbreviation,
        title: task.name,
        link: ['/projects', this.projectId, 'dashboard', task.abbreviation],
        task: this.projectTaskFor(task),
        stamps,
      };
    }),
  );

  projectTaskFor(task: SkillTask): Task | undefined {
    return this.project?.findTaskForDefinition(task.taskDefinitionId);
  }

  private defaultSortWeightFor(task: SkillTask): number {
    return this.projectTaskFor(task)?.topWeight ?? this.taskSequenceFor(task);
  }

  private taskSequenceFor(task: SkillTask): number {
    return (
      this.project?.unit?.taskDefinitions.find(
        (definition) => definition.id === task.taskDefinitionId,
      )?.seq ?? Number.MAX_SAFE_INTEGER
    );
  }

  private taskGradeFor(task: SkillTask): number {
    return (
      this.project?.unit?.taskDefinitions.find(
        (definition) => definition.id === task.taskDefinitionId,
      )?.targetGrade ?? Number.MAX_SAFE_INTEGER
    );
  }

  private meterFor(skillId: number) {
    const grades = this.project.unit.gradeDefinitions
      .filter((grade) => grade.value >= 0)
      .sort((left, right) => left.value - right.value);
    const opportunities = this.ringTasks().filter(
      (task) =>
        task.skills.some((level) => level.skillId === skillId) ||
        task.evidence.some((level) => level.skillId === skillId),
    );
    return skillMeter(
      grades.map((grade) => {
        const tasks = opportunities.filter((task) => this.taskGradeFor(task) === grade.value);
        return {
          total: tasks.length,
          submitted: tasks.filter((task) => task.evidence.some((row) => row.skillId === skillId))
            .length,
          endorsed: tasks.filter((task) =>
            task.evidence.some((row) => row.skillId === skillId && !!row.endorsedAt),
          ).length,
        };
      }),
    );
  }

  hasEndorsedEvidenceAtLevel(skillId: number, rank: number): boolean {
    return this.visibleTasks().some((task) =>
      task.evidence.some(
        (evidence) =>
          evidence.skillId === skillId && evidence.rank >= rank && !!evidence.endorsedAt,
      ),
    );
  }
}
