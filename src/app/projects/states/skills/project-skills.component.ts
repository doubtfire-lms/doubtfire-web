import {Component, OnInit, TemplateRef, ViewChild, computed, signal} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {ActivatedRoute} from '@angular/router';
import {Project, Task} from 'src/app/api/models/doubtfire-model';
import {ProjectSkillProgress, SkillEvidence, SkillLevel} from 'src/app/api/models/skills';
import {GradeDefinition} from 'src/app/api/models/unit';
import {CompetencyService} from 'src/app/api/services/competency.service';

type SkillTask = ProjectSkillProgress['tasks'][number];

interface SkillColumn {
  skillId: number;
  code: string;
  name: string;
  target?: SkillLevel;
}

interface SkillStamp {
  level: SkillLevel;
  evidence?: SkillEvidence;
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
  progress = signal<ProjectSkillProgress | null>(null);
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
    for (const target of progress.unitDefinition?.requiredSkills ?? []) {
      columns.set(target.skillId, {
        skillId: target.skillId,
        code: target.skillCode ?? '',
        name: target.skillName ?? '',
        target,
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
          task.skills.some((level) => level.skillId === column.skillId) ||
          task.evidence.some((evidence) => evidence.skillId === column.skillId),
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

  private countEvidence(tasks: SkillTask[], skillId: number): EvidenceProgress {
    let pending = 0;
    let endorsed = 0;
    for (const task of tasks) {
      const evidence = task.evidence.filter((row) => row.skillId === skillId);
      if (evidence.some((row) => !!row.endorsedAt)) {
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
      .filter((level) => level.skillId === skillId)
      .map((level) => ({
        level,
        evidence: task.evidence.find((row) => row.id === level.id),
        earlierMapping: false,
      }));
    const earlier = task.evidence
      .filter((evidence) => evidence.skillId === skillId && !mappedLevelIds.has(evidence.id))
      .map((evidence) => ({level: evidence, evidence, earlierMapping: true}));
    return [...mapped, ...earlier];
  }

  evidenceLabel(evidence?: SkillEvidence): string {
    if (evidence?.endorsedAt) {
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
          evidence.skillId === skillId && evidence.rank >= rank && !!evidence.endorsedAt,
      ),
    );
  }
}
