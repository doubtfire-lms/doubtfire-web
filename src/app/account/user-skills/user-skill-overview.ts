import type {UnitSkillEvidence, UnitSkillProgress} from 'src/app/api/models/skills';
import {
  SkillColumn,
  SkillRow,
  SkillStamp,
  addSkillStamp,
  skillMeter,
} from 'src/app/common/skill-overview/skill-overview';

function evidenceLabel({submitted, endorsed}: UnitSkillEvidence): string {
  return `${submitted} ${submitted === 1 ? 'task' : 'tasks'} submitted · ${endorsed} endorsed`;
}

function byRank(left: UnitSkillEvidence, right: UnitSkillEvidence): number {
  return left.level.rank - right.level.rank;
}

function skillColumn(counts: Map<number, UnitSkillEvidence>): SkillColumn {
  const levels = Array.from(counts.values()).sort(byRank);
  const highestEndorsed = levels.filter((row) => row.endorsed > 0).at(-1);
  const best = highestEndorsed ?? levels[levels.length - 1];
  const {level} = best;
  return {
    skillId: level.skillId,
    code: level.skillCode,
    name: level.skillName,
    summary: {
      level,
      label: highestEndorsed ? 'Highest endorsed' : 'Highest submitted',
      met: !!highestEndorsed,
      detail: evidenceLabel(best) + ' at this level',
      meter: skillMeter(
        levels.map(({submitted, endorsed}) => ({total: submitted, submitted, endorsed})),
      ),
    },
  };
}

export function userSkillOverview(
  units: UnitSkillProgress[],
  totals?: UnitSkillEvidence[],
): {
  rows: SkillRow[];
  columns: SkillColumn[];
} {
  // A shared task can appear in several rows. Only the API can count it once across units.
  const skills: Map<number, Map<number, UnitSkillEvidence>> = new Map();
  for (const {level, submitted, endorsed} of totals ?? units.flatMap((unit) => unit.evidence)) {
    const levels = skills.get(level.skillId) ?? new Map<number, UnitSkillEvidence>();
    const previous = levels.get(level.id);
    levels.set(level.id, {
      level,
      submitted: (previous?.submitted ?? 0) + submitted,
      endorsed: (previous?.endorsed ?? 0) + endorsed,
    });
    skills.set(level.skillId, levels);
  }

  const rows = units.map((unit) => {
    const stamps: Map<number, SkillStamp[]> = new Map();
    for (const entry of [...unit.evidence].sort(byRank)) {
      const {level, endorsed} = entry;
      addSkillStamp(stamps, {
        level,
        state: endorsed ? 'endorsed' : 'submitted',
        detail: evidenceLabel(entry),
      });
    }
    return {
      id: unit.projectId,
      label: unit.code,
      title: unit.name,
      subtitle: [unit.teachingPeriod, ...unit.courseCodes].join(' · '),
      link: ['/projects', unit.projectId, 'skills'],
      stamps,
    };
  });
  const columns = Array.from(skills.values(), skillColumn).sort(
    (left, right) => left.code.localeCompare(right.code) || left.skillId - right.skillId,
  );
  return {rows, columns};
}
