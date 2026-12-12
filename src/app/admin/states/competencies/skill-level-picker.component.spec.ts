import {describe, expect, it} from 'vitest';
import {Skill} from 'src/app/api/models/skills';
import {SkillLevelPickerComponent} from './skill-level-picker.component';

describe('SkillLevelPickerComponent', () => {
  const picker = new SkillLevelPickerComponent();

  it('displays an empty input when the autocomplete is initialised or cleared', () => {
    expect(picker.displaySkill(undefined)).toBe('');
    expect(picker.displaySkill(null)).toBe('');
  });

  it('preserves search text and formats the selected skill', () => {
    const skill = Object.assign(new Skill(), {code: 'PROG', name: 'Programming'});
    expect(picker.displaySkill('pro')).toBe('pro');
    expect(picker.displaySkill(skill)).toBe('PROG · Programming');
  });
});
