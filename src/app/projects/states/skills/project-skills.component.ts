import {Component, OnInit, TemplateRef, ViewChild, computed, signal} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute} from '@angular/router';
import {Project, Task} from 'src/app/api/models/doubtfire-model';
import {GradeDefinition} from 'src/app/api/models/unit';
import {
  CompetencyService,
  SkillEvidenceDto,
  SkillLevelDto,
  SkillProgressDto,
} from 'src/app/api/services/competency.service';

type SkillTask = SkillProgressDto['tasks'][number];

interface SkillColumn {
  skillId: number;
  code: string;
  name: string;
  target?: SkillLevelDto;
}

interface SkillStamp {
  level: SkillLevelDto;
  evidence?: SkillEvidenceDto;
  earlierMapping: boolean;
}

interface SelectedStamp extends SkillStamp {
  task?: SkillTask;
  isTarget: boolean;
}

interface EvidenceProgress {
  total: number;
  pending: number;
  endorsed: number;
}

interface OverallSkillProgress extends EvidenceProgress {
  submittedPercent: number;
  endorsedPercent: number;
}

interface GradeSkillProgress extends OverallSkillProgress {
  grade: GradeDefinition;
  radius: number;
}

interface TargetSkillProgress {
  overall: OverallSkillProgress;
  rings: GradeSkillProgress[];
}

@Component({
  selector: 'f-project-skills',
  standalone: false,
  templateUrl: './project-skills.component.html',
  styleUrls: ['./project-skills.component.scss'],
})
export class ProjectSkillsComponent implements OnInit {
  @ViewChild('detailsDialog') detailsDialog: TemplateRef<unknown>;

  projectId: number;
  project: Project;
  progress = signal<SkillProgressDto | null>(null);
  error = signal('');
  selectedStamp = signal<SelectedStamp | null>(null);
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
  skillColumns = computed<SkillColumn[]>(() => {
    const progress = this.progress();
    if (!progress) {
      return [];
    }

    const columns: Map<number, SkillColumn> = new Map();
    for (const target of progress.unit_definition?.required_skills ?? []) {
      columns.set(target.skill_id, {
        skillId: target.skill_id,
        code: target.skill_code ?? '',
        name: target.skill_name ?? '',
        target,
      });
    }
    for (const task of this.visibleTasks()) {
      for (const level of [...task.skills, ...task.evidence]) {
        if (!columns.has(level.skill_id)) {
          columns.set(level.skill_id, {
            skillId: level.skill_id,
            code: level.skill_code ?? '',
            name: level.skill_name ?? '',
          });
        }
      }
    }
    return [...columns.values()];
  });
  targetProgress = computed(() => {
    const progress = this.progress();
    const result: Map<number, TargetSkillProgress> = new Map();
    const grades = this.project?.unit?.gradeDefinitions
      .filter((grade) => grade.value >= 0)
      .sort((left, right) => left.value - right.value);
    if (!progress || !grades?.length) {
      return result;
    }

    for (const column of this.skillColumns()) {
      if (!column.target) {
        continue;
      }

      const opportunities = this.ringTasks().filter(
        (task) =>
          task.skills.some((level) => level.skill_id === column.skillId) ||
          task.evidence.some((evidence) => evidence.skill_id === column.skillId),
      );
      const gradeProgress = grades.map((grade, index) => {
        const tasks = opportunities.filter((task) => this.taskGradeFor(task) === grade.value);
        const evidence = this.countEvidence(tasks, column.skillId);
        return {
          ...evidence,
          grade,
          radius: 90 - (grades.length - index - 1) * 12,
          submittedPercent: this.percent(evidence.endorsed + evidence.pending, evidence.total),
          endorsedPercent: this.percent(evidence.endorsed, evidence.total),
        };
      });
      const rings = gradeProgress.filter(
        (ring) => ring.grade.value <= this.project.targetGrade && ring.total > 0,
      );
      const totals = rings.reduce<EvidenceProgress>(
        (sum, ring) => ({
          total: sum.total + ring.total,
          pending: sum.pending + ring.pending,
          endorsed: sum.endorsed + ring.endorsed,
        }),
        {total: 0, pending: 0, endorsed: 0},
      );

      result.set(column.skillId, {
        overall: {
          ...totals,
          submittedPercent: this.percent(totals.endorsed + totals.pending, totals.total),
          endorsedPercent: this.percent(totals.endorsed, totals.total),
        },
        rings,
      });
    }
    return result;
  });

  constructor(
    private route: ActivatedRoute,
    private competencies: CompetencyService,
    private dialog: MatDialog,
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

  projectTaskFor(task: SkillTask): Task | undefined {
    return this.project?.findTaskForDefinition(task.task_definition_id);
  }

  private defaultSortWeightFor(task: SkillTask): number {
    return this.projectTaskFor(task)?.topWeight ?? this.taskSequenceFor(task);
  }

  private taskSequenceFor(task: SkillTask): number {
    return (
      this.project?.unit?.taskDefinitions.find(
        (definition) => definition.id === task.task_definition_id,
      )?.seq ?? Number.MAX_SAFE_INTEGER
    );
  }

  private taskGradeFor(task: SkillTask): number {
    return (
      this.project?.unit?.taskDefinitions.find(
        (definition) => definition.id === task.task_definition_id,
      )?.targetGrade ?? Number.MAX_SAFE_INTEGER
    );
  }

  private countEvidence(tasks: SkillTask[], skillId: number): EvidenceProgress {
    let pending = 0;
    let endorsed = 0;
    for (const task of tasks) {
      const evidence = task.evidence.filter((row) => row.skill_id === skillId);
      if (evidence.some((row) => !!row.endorsed_at)) {
        endorsed++;
      } else if (evidence.length) {
        pending++;
      }
    }
    return {total: tasks.length, pending, endorsed};
  }

  private percent(count: number, total: number): number {
    return total ? (count / total) * 100 : 0;
  }

  stampsFor(task: SkillTask, skillId: number): SkillStamp[] {
    const mappedLevelIds = new Set(task.skills.map((level) => level.id));
    const mapped = task.skills
      .filter((level) => level.skill_id === skillId)
      .map((level) => ({
        level,
        evidence: task.evidence.find((row) => row.id === level.id),
        earlierMapping: false,
      }));
    const earlier = task.evidence
      .filter((evidence) => evidence.skill_id === skillId && !mappedLevelIds.has(evidence.id))
      .map((evidence) => ({level: evidence, evidence, earlierMapping: true}));
    return [...mapped, ...earlier];
  }

  evidenceLabel(evidence?: SkillEvidenceDto): string {
    if (evidence?.endorsed_at) {
      return 'Evidence endorsed';
    }
    if (evidence) {
      return 'Submitted, awaiting completion';
    }
    return 'No evidence submitted';
  }

  openStamp(stamp: SelectedStamp): void {
    this.selectedStamp.set(stamp);
    this.dialog.open(this.detailsDialog, {width: '32rem', maxWidth: '92vw'});
  }

  hasEndorsedEvidenceAtLevel(skillId: number, rank: number): boolean {
    return this.visibleTasks().some((task) =>
      task.evidence.some(
        (evidence) =>
          evidence.skill_id === skillId && evidence.rank >= rank && !!evidence.endorsed_at,
      ),
    );
  }
}
