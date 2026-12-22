import {beforeEach, describe, expect, it, vi} from 'vitest';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Subject, of, throwError} from 'rxjs';
import {SkillLevel} from 'src/app/api/models/skills';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {TaskDefinitionSkillsComponent} from './task-definition-skills.component';

describe('TaskDefinitionSkillsComponent', () => {
  const first = Object.assign(new SkillLevel(), {skillId: 1, id: 11});
  const second = Object.assign(new SkillLevel(), {skillId: 2, id: 22});
  const taskMappings = vi.fn<CompetencyService['taskMappings']>();
  const saveTaskMappings = vi.fn<CompetencyService['saveTaskMappings']>();
  let fixture: ComponentFixture<TaskDefinitionSkillsComponent>;
  let component: TaskDefinitionSkillsComponent;

  beforeEach(() => {
    taskMappings.mockReset().mockImplementation((_, id) => of([id === 1 ? first : second]));
    saveTaskMappings.mockReset().mockReturnValue(of([]));
    const skills = [first, second].map((level) => ({
      id: level.skillId,
      code: 'S' + level.skillId,
      name: 'Skill ' + level.skillId,
      levels: [level],
    }));
    TestBed.configureTestingModule({
      imports: [TaskDefinitionSkillsComponent],
      providers: [
        {
          provide: CompetencyService,
          useValue: {
            frameworks: () => of([{skills}]),
            suggestions: () => of([]),
            taskMappings,
            saveTaskMappings,
          },
        },
      ],
    });
    fixture = TestBed.createComponent(TaskDefinitionSkillsComponent);
    component = fixture.componentInstance;
  });

  function select(id: number): void {
    fixture.componentRef.setInput('taskDefinition', {
      id,
      unit: {id: 42},
      allowStudentSkillSelection: false,
    });
    fixture.detectChanges();
  }

  it('keeps the skill picker visible and disabled on Program tasks', async () => {
    fixture.componentRef.setInput('taskDefinition', {
      id: 1,
      unit: {id: 42},
      inheritedFromProgram: true,
      uploadRequirements: [{key: 'file0', name: 'Report', type: 'document'}],
    });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const root = fixture.nativeElement;
    expect(root.querySelector('f-skill-level-picker input').disabled).toBe(true);
    expect(root.querySelector('f-setting-toggle [role="switch"]').disabled).toBe(true);
    component.saveMappings();
    expect(saveTaskMappings).not.toHaveBeenCalled();
  });

  it('saves mappings on the learning module and leaves student claims to teaching units', () => {
    fixture.componentRef.setInput('taskDefinition', {id: 1, unit: {id: 7, learningModule: true}});
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('f-setting-toggle')).toBeNull();
    component.editor.selectedLevels[2] = second.id;
    component.saveMappings();
    expect(saveTaskMappings).toHaveBeenCalledWith(7, 1, [11, 22]);
  });

  it('shows inherited levels without a picker and lets the teaching unit enable claims', async () => {
    const service = TestBed.inject(CompetencyService);
    const frameworks = vi.spyOn(service, 'frameworks');
    const suggestions = vi.spyOn(service, 'suggestions');
    const task = {
      id: 3,
      moduleTaskDefinitionId: 1,
      unit: {id: 42},
      uploadRequirements: [{key: 'file0', name: 'Kite sketch', type: 'document'}],
      allowStudentSkillSelection: false,
    };
    taskMappings.mockReturnValueOnce(
      of([
        Object.assign(new SkillLevel(), {
          id: 11,
          skillCode: 'GLIDE',
          skillName: 'Kite tuning',
          name: 'Level 2 - Assist',
        }),
      ]),
    );
    fixture.componentRef.setInput('taskDefinition', task);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(taskMappings).toHaveBeenCalledWith(42, 3);
    expect(frameworks).not.toHaveBeenCalled();
    expect(suggestions).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Kite tuning');
    expect(fixture.nativeElement.textContent).toContain('Level 2 - Assist');
    fixture.nativeElement.querySelector('f-setting-toggle [role="switch"]').click();
    await fixture.whenStable();
    expect(task.allowStudentSkillSelection).toBe(true);
    component.saveMappings();
    expect(saveTaskMappings).not.toHaveBeenCalled();
  });

  it('keeps an unmapped import read-only and restores the picker for a unit task', () => {
    taskMappings.mockReturnValueOnce(of([]));
    fixture.componentRef.setInput('taskDefinition', {
      id: 3,
      moduleTaskDefinitionId: 1,
      unit: {id: 42},
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'No skills have been assigned in the learning module',
    );
    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeNull();

    select(1);
    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeTruthy();
  });

  it('updates the draft when student skill selection is toggled without saving', async () => {
    const task = {
      id: 1,
      unit: {id: 42},
      uploadRequirements: [{key: 'file0', name: 'Kite sketch', type: 'document'}],
      allowStudentSkillSelection: false,
      save: vi.fn(() => of({})),
    };
    fixture.componentRef.setInput('taskDefinition', task);
    fixture.detectChanges();
    await fixture.whenStable();

    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector(
      'f-setting-toggle [role="switch"]',
    );
    toggle.click();
    await fixture.whenStable();

    expect(task.allowStudentSkillSelection).toBe(true);
    expect(task.save).not.toHaveBeenCalled();
    expect(saveTaskMappings).not.toHaveBeenCalled();
  });

  it('requires an upload before students can select skills but keeps staff mappings editable', () => {
    select(1);
    const toggle: HTMLButtonElement = fixture.nativeElement.querySelector(
      'f-setting-toggle [role="switch"]',
    );
    expect(toggle.disabled).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Add at least one file upload requirement');
    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeTruthy();
  });

  it('clears the picker while switching tasks and cancels stale loads', () => {
    select(1);
    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeTruthy();

    const pending: Subject<SkillLevel[]> = new Subject();
    taskMappings.mockReturnValueOnce(pending);
    select(2);
    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeNull();
    component.saveMappings();
    expect(saveTaskMappings).not.toHaveBeenCalled();

    select(1);
    expect(pending.observed).toBe(false);
    pending.next([second]);
    pending.complete();
    expect(component.editor.selectedLevels).toEqual({1: 11});
    component.saveMappings();
    expect(saveTaskMappings).toHaveBeenCalledWith(42, 1, [11]);
  });

  it('blocks edits after a failed load until the selected task loads successfully', () => {
    select(1);
    taskMappings.mockReturnValueOnce(throwError(() => new Error('Unavailable')));
    select(2);
    expect(component.loadFailed).toBe(true);
    component.saveMappings();
    expect(saveTaskMappings).not.toHaveBeenCalled();

    component.load();
    expect(component.loadFailed).toBe(false);
    expect(component.editor.selectedLevels).toEqual({2: 22});
  });

  it.each(['success', 'failure'])('isolates a late save %s from the next task', (outcome) => {
    const pending: Subject<SkillLevel[]> = new Subject();
    saveTaskMappings.mockReturnValueOnce(pending);
    select(1);
    delete component.editor.selectedLevels[1];
    component.saveMappings();
    expect(saveTaskMappings).toHaveBeenCalledWith(42, 1, []);
    select(2);

    if (outcome === 'success') {
      pending.next([]);
      pending.complete();
    } else {
      pending.error(new Error('Could not save'));
    }

    expect(component.editor.selectedLevels).toEqual({2: 22});
    expect(component.editor.error).toBe('');
    expect(component.editor.message).toBe('');
    expect(component.saving).toBe(false);
  });

  it('keeps the saved mappings when returning from an unsaved task during a save', () => {
    const pending: Subject<SkillLevel[]> = new Subject();
    saveTaskMappings.mockReturnValueOnce(pending);
    select(1);
    component.editor.selectedLevels[2] = second.id;
    component.saveMappings();

    fixture.componentRef.setInput('taskDefinition', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Save the task before choosing skills.');
    select(1);
    expect(taskMappings).toHaveBeenCalledTimes(1);
    pending.next([first, second]);
    pending.complete();
    expect(component.editor.selectedLevels).toEqual({1: 11, 2: 22});
    expect(component.saving).toBe(false);
  });

  it('restores the original levels when a save fails after returning to its task', () => {
    const pending: Subject<SkillLevel[]> = new Subject();
    saveTaskMappings.mockReturnValueOnce(pending);
    select(1);
    delete component.editor.selectedLevels[1];
    component.saveMappings();
    select(2);
    select(1);

    expect(taskMappings).toHaveBeenCalledTimes(2);
    expect(component.saving).toBe(true);
    expect(fixture.nativeElement.querySelector('f-skill-level-picker')).toBeNull();
    component.saveMappings();
    expect(saveTaskMappings).toHaveBeenCalledTimes(1);
    pending.error(new Error('Could not save'));
    expect(component.saving).toBe(false);
    expect(component.editor.selectedLevels).toEqual({1: 11});
    expect(component.editor.error).toContain('Could not save');
  });
});
