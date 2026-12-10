import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {of} from 'rxjs';
import {LearningModule, ModuleTaskDefinition} from 'src/app/api/models/learning-module';
import {LearningModuleService} from 'src/app/api/services/learning-module.service';
import {AddModuleTaskDialogComponent} from './add-module-task-dialog.component';

describe('AddModuleTaskDialogComponent', () => {
  const mt2 = createTask(2);
  const mt3 = createTask(3, [mt2.id]);
  const mt4 = createTask(4, [mt3.id]);
  const mt5 = createTask(5, [mt4.id]);
  const mt6 = createTask(6, [mt4.id]);

  const close = vi.fn();
  let component: AddModuleTaskDialogComponent;

  beforeEach(() => {
    const module = new LearningModule();
    for (const task of [mt2, mt3, mt4, mt5, mt6]) {
      module.taskDefinitionsCache.add(task);
    }
    close.mockClear();

    TestBed.configureTestingModule({
      providers: [
        {provide: LearningModuleService, useValue: {query: () => of([module])}},
        {provide: MatDialogRef, useValue: {close}},
        {
          provide: MAT_DIALOG_DATA,
          useValue: {addedTaskIds: new Set([mt2.id]), draftTaskIds: new Set()},
        },
      ],
    });
    component = TestBed.runInInjectionContext(() => new AddModuleTaskDialogComponent());
  });

  it('selects prerequisites and returns the full chain with the drafts', () => {
    component.toggleTask(mt5, true);

    expect(component.prerequisiteCodes(mt5)).toBe('MT4');
    expect(component.selection().requiredTaskIds).toEqual(new Set([mt4.id, mt3.id]));
    expect(component.selection().tasks.size).toBe(3);

    component.addDrafts();
    expect(close).toHaveBeenCalledWith([
      {definition: mt5, prerequisiteIds: new Set([mt4.id, mt3.id, mt2.id])},
      {definition: mt4, prerequisiteIds: new Set([mt3.id, mt2.id])},
      {definition: mt3, prerequisiteIds: new Set([mt2.id])},
    ]);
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
    return Object.assign(new ModuleTaskDefinition(), {
      id,
      abbreviation: `MT${id}`,
      prerequisiteIds,
    });
  }
});
