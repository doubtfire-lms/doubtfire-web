import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {TaskPrerequisiteService} from 'src/app/api/services/task-prerequisite.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {TaskDefinitionPrerequisitesComponent} from './task-definition-prerequisites.component';

describe('TaskDefinitionPrerequisitesComponent', () => {
  let component: TaskDefinitionPrerequisitesComponent;
  let unit: Unit;
  const addTaskPrerequisite = vi.fn();

  function addTask(id: number, abbreviation: string, moduleTaskDefinitionId?: number) {
    const task = Object.assign(new TaskDefinition(unit), {
      id,
      abbreviation,
      name: abbreviation,
      targetGrade: 1,
      moduleTaskDefinitionId,
    });
    unit.taskDefinitionCache.add(task);
    return task;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TaskDefinitionPrerequisitesComponent,
        {provide: TaskDefinitionService, useValue: {addTaskPrerequisite}},
        {provide: TaskPrerequisiteService, useValue: {}},
        {provide: AlertService, useValue: {error: vi.fn()}},
      ],
    });
    unit = new Unit();
    component = TestBed.inject(TaskDefinitionPrerequisitesComponent);
    component.taskDefinition = addTask(1, 'REPORT');
    component.ngOnInit();
  });

  afterEach(() => component.ngOnDestroy());

  it('only offers local prerequisites in a teaching unit, including when searching', () => {
    const local = addTask(2, 'LAB');
    const imported = addTask(3, 'GIT1', 12);

    component.searchCtrl.setValue('');
    expect(component.filteredTaskDefs).toEqual([local]);
    component.searchCtrl.setValue('git');
    expect(component.filteredTaskDefs).toEqual([]);

    component.selectedTaskPrerequisite = imported;
    component.addTaskPrerequisite(new Event('click'));
    expect(addTaskPrerequisite).not.toHaveBeenCalled();
  });

  it('still offers tasks authored in the same learning module', () => {
    unit.learningModule = true;
    const source = addTask(2, 'GIT1');
    component.searchCtrl.setValue('git');
    expect(component.filteredTaskDefs).toEqual([source]);
  });
});
