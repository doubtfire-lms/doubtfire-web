import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {Subject, of, throwError} from 'rxjs';
import {LearningModule, ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {LearningModuleService} from 'src/app/api/services/learning-module.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {AddModuleTaskDialogComponent} from './add-module-task-dialog.component';

describe('AddModuleTaskDialogComponent', () => {
  const mt2 = createTask(2);
  const mt3 = createTask(3, [mt2.id]);
  const mt4 = createTask(4, [mt3.id]);
  const mt5 = createTask(5, [mt4.id]);
  const mt6 = createTask(6, [mt4.id]);

  const close = vi.fn();
  const placeModuleTasks = vi.fn();
  let component: AddModuleTaskDialogComponent;
  let unit: Unit;

  beforeEach(() => {
    const module = new LearningModule();
    module.code = 'VC101';
    module.name = 'Git Basics';
    module.description = 'Version control';
    module.taskDefinitions = [mt2, mt3, mt4, mt5, mt6];
    close.mockClear();
    placeModuleTasks.mockReset();
    unit = new Unit();
    const existingPlacement = Object.assign(new TaskDefinition(unit), {
      id: 20,
      moduleTaskDefinitionId: mt2.id,
    });
    unit.taskDefinitionCache.add(existingPlacement);

    TestBed.configureTestingModule({
      providers: [
        {provide: LearningModuleService, useValue: {query: () => of([module])}},
        {provide: TaskDefinitionService, useValue: {placeModuleTasks}},
        {provide: MatDialogRef, useValue: {close}},
        {provide: MAT_DIALOG_DATA, useValue: unit},
      ],
    });
    component = TestBed.runInInjectionContext(() => new AddModuleTaskDialogComponent());
  });

  it('matches code, names and descriptions in any word order', () => {
    component.moduleFilter.set('CONTROL   vc10 git');
    expect(component.visibleModules()).toHaveLength(1);
    component.selectModule(component.visibleModules()[0]);
    component.taskFilter.set('exercise MT3 task');
    expect(component.visibleTasks()).toEqual([mt3]);
    component.moduleFilter.set('VC999');
    expect(component.visibleModules()).toEqual([]);
  });

  it('saves selected tasks in one request and closes with the saved placements', () => {
    component.toggleTask(mt5, true);
    component.toggleTask(mt6, true);

    expect(component.prerequisiteCodes(mt5)).toBe('MT4');
    expect(component.selection().requiredTaskIds).toEqual(new Set([mt4.id, mt3.id]));
    expect(component.selection().tasks.size).toBe(4);

    const response: Subject<TaskDefinition[]> = new Subject();
    placeModuleTasks.mockReturnValue(response);
    component.addTasks();
    component.addTasks();
    expect(placeModuleTasks).toHaveBeenCalledExactlyOnceWith(unit, [mt5.id, mt6.id]);
    expect(close).not.toHaveBeenCalled();
    expect(component.saving()).toBe(true);

    const placements = [mt5, mt4, mt3, mt6].map((task) =>
      Object.assign(new TaskDefinition(unit), {id: task.id * 10, moduleTaskDefinitionId: task.id}),
    );
    response.next([...placements, unit.taskDefinitionCache.get(20)]);
    response.complete();
    expect(close).toHaveBeenCalledWith(placements);
  });

  it('keeps the selection available to retry after an import error', () => {
    component.toggleTask(mt5, true);
    placeModuleTasks.mockReturnValue(throwError(() => 'An import error'));

    component.addTasks();

    expect(close).not.toHaveBeenCalled();
    expect(component.importError()).toBe('An import error');
    expect(component.saving()).toBe(false);
    expect(component.selection().tasks.has(mt5.id)).toBe(true);
  });

  it('keeps a shared prerequisite selected until all its dependants are deselected', () => {
    component.toggleTask(mt5, true);
    component.toggleTask(mt6, true);

    expect(component.selection().requiredTaskIds.has(mt4.id)).toBe(true);

    component.toggleTask(mt5, false);
    expect(component.selection().requiredTaskIds.has(mt4.id)).toBe(true);

    component.toggleTask(mt6, false);
    expect(component.selection().tasks.size).toBe(0);
  });

  it('keeps a manually selected prerequisite when its dependant is deselected', () => {
    component.toggleTask(mt4, true);
    component.toggleTask(mt5, true);
    component.toggleTask(mt5, false);

    expect([...component.selection().tasks.keys()]).toEqual([mt4.id, mt3.id]);
    expect(component.selection().requiredTaskIds.has(mt4.id)).toBe(false);
  });

  function createTask(id: number, prerequisiteIds: number[] = []): ModuleTaskDefinition {
    return {
      id,
      abbreviation: `MT${id}`,
      name: `Task ${id}`,
      description: 'Practice exercise',
      prerequisite_ids: prerequisiteIds,
    };
  }
});
