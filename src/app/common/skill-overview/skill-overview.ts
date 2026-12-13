import type {Task} from 'src/app/api/models/doubtfire-model';
import type {SkillLevel, SkillOpportunity} from 'src/app/api/models/skills';

export interface SkillCounts {
  total: number;
  submitted: number;
  endorsed: number;
}

export interface SkillColumn {
  skillId: number;
  code: string;
  name: string;
  summary?: {
    level: SkillLevel;
    label: string;
    detail: string;
    met: boolean;
    meter: ReturnType<typeof skillMeter>;
  };
}

export interface SkillStamp {
  level: SkillLevel;
  state: 'mapped' | 'submitted' | 'verified' | 'endorsed';
  studentSelected?: boolean;
  earlierMapping?: boolean;
  detail?: string;
}

export interface SkillRow {
  id: number;
  label: string;
  title: string;
  subtitle?: string;
  link: (string | number)[];
  task?: Task;
  stamps: Map<number, SkillStamp[]>;
}

export function addSkillStamp(stamps: SkillRow['stamps'], stamp: SkillStamp): void {
  const skillId = stamp.level.skillId;
  const levels = stamps.get(skillId) ?? [];
  levels.push(stamp);
  stamps.set(skillId, levels);
}

export function taskSkillStamps(task: SkillOpportunity): SkillRow['stamps'] {
  const stamps: Map<number, SkillStamp[]> = new Map();
  const evidence = new Map(task.evidence.map((row) => [row.id, row]));
  for (const level of task.skills) {
    const row = evidence.get(level.id);
    addSkillStamp(stamps, {
      level,
      state: row?.endorsedAt ? 'endorsed' : row ? 'submitted' : 'mapped',
      studentSelected: row?.studentSelected,
    });
    evidence.delete(level.id);
  }
  for (const level of evidence.values()) {
    addSkillStamp(stamps, {
      level,
      state: level.endorsedAt ? 'endorsed' : 'submitted',
      studentSelected: level.studentSelected,
      earlierMapping: !level.studentSelected,
    });
  }
  return stamps;
}

// Both views count submitted work inclusively. Green overlays the endorsed part of blue.
export function skillMeter(groups: SkillCounts[]) {
  const percentages = ({total, submitted, endorsed}: SkillCounts) => ({
    submittedPercent: total ? (submitted / total) * 100 : 0,
    endorsedPercent: total ? (endorsed / total) * 100 : 0,
  });
  const totals = groups.reduce(
    (sum, group) => ({
      total: sum.total + group.total,
      submitted: sum.submitted + group.submitted,
      endorsed: sum.endorsed + group.endorsed,
    }),
    {total: 0, submitted: 0, endorsed: 0},
  );
  // Keep the inner ring clear of the centre when a framework has more than four levels.
  const spacing = Math.min(12, 36 / Math.max(1, groups.length - 1));
  return {
    overall: {...totals, ...percentages(totals)},
    width: spacing * (10 / 12),
    rings: groups.flatMap((group, index) =>
      group.total
        ? [{...percentages(group), radius: 90 - (groups.length - index - 1) * spacing}]
        : [],
    ),
  };
}
