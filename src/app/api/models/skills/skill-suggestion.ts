import type {SkillLevel} from './skill-level';

export class SkillSuggestion {
  constructor(
    readonly level: SkillLevel,
    readonly source: 'unit_definition' | 'course',
  ) {}

  get skillId(): number {
    return this.level.skillId;
  }
}
