import {describe, expect, it} from 'vitest';
import {Skill, SkillLevel} from 'src/app/api/models/skills';
import {SkillLevelPickerComponent} from './skill-level-picker.component';

describe('SkillLevelPickerComponent', () => {
  const picker = new SkillLevelPickerComponent();

  it('offers only eligible levels and rejects a stale choice outside the allowed range', () => {
    const editor = new SkillLevelPickerComponent();
    const skill = Object.assign(new Skill(), {id: 12, code: 'KITE', name: 'Kite tuning'});
    for (const rank of [1, 2, 4, 5]) {
      skill.levelsCache.add(Object.assign(new SkillLevel(), {id: rank * 10, rank}));
    }
    editor.allowedLevelIds = new Set([40]);
    editor.pickSkill(skill);
    expect(editor.availableLevels.map((level) => level.rank)).toEqual([4]);
    expect(editor.levelId).toBe(40);
    editor.levelId = 20;
    editor.addLevel();
    expect(editor.selection).toEqual({});
    editor.levelId = 50;
    editor.addLevel();
    expect(editor.selection).toEqual({});
    editor.levelId = 40;
    editor.addLevel();
    expect(editor.selection[skill.id]).toBe(40);
    expect(skill.levels.map((level) => level.rank)).toEqual([1, 2, 4, 5]);
  });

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
