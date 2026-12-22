import {beforeEach, describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {ChangeDetectorRef} from '@angular/core';
import {Subject} from 'rxjs';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {UnitTaskEditorComponent} from './unit-task-editor.component';

describe('Manage Due Dates', () => {
  let editor: UnitTaskEditorComponent;
  let service: TaskDefinitionService;
  let task: TaskDefinition;
  let response: Subject<object>;
  const put = vi.fn((_url: string, _body: object) => response);
  const unit = new Unit();
  unit.id = 31;
  const credit = unit.gradeDefinitions.find((grade) => grade.value === 1);

  beforeEach(() => {
    response = new Subject<object>();
    put.mockClear();
    service = new TaskDefinitionService(
      {put} as unknown as HttpClient,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );
    editor = new UnitTaskEditorComponent(
      {} as never,
      {markForCheck: vi.fn()} as unknown as ChangeDetectorRef,
      service,
      {} as never,
      {success: vi.fn(), error: vi.fn()} as unknown as AlertService,
      {} as never,
      {} as never,
      {} as never,
    );
    unit.inheritedRecords = {};
    unit.allowFlexibleDates = true;
    editor.unit = unit;
    task = new TaskDefinition(unit);
    task.updateFromJson(
      {
        id: 5,
        name: 'Chart a trail',
        target_grade: 0,
        start_date: '2027-03-01',
        target_date: '2027-03-07',
        due_date: '2027-03-21',
        grade_due_dates: [],
      },
      service.mapping,
    );
    task.setOriginalSaveData(service.mapping);
  });

  it('leaves inherited dates untouched when a bulk edit is attempted', () => {
    unit.inheritedRecords = {TaskDefinition: [task.id]};
    const deadline = task.dueDate;
    editor.setFeedbackDeadline(task, new Date(2027, 2, 28));
    expect(task.dueDate).toEqual(deadline);
    expect(put).not.toHaveBeenCalled();
  });

  it('saves a deadline despite an incomplete resource draft and preserves unrelated edits', () => {
    const serializeTask = vi.spyOn(task, 'toJson');
    task.name = 'Draft title';
    task.startDate = new Date(2027, 2, 4);
    task.contentLinkChanges = {
      task_definition: {unitContentSiteId: null, route: ''},
      task_definition_resource: {unitContentSiteId: 7, route: ''},
    };
    expect(task.needsResourceFile).toBe(true);
    editor.setFeedbackDeadline(task, new Date(2027, 2, 28));
    expect(put.mock.calls[0][0]).toMatch(/\/units\/31\/task_definitions\/5$/);
    expect(put.mock.calls[0][1]).toEqual({task_def: {due_date: '2027-03-28'}});

    response.next({...task.originalJson, due_date: '2027-03-28'});
    response.complete();
    expect(serializeTask).not.toHaveBeenCalled();
    expect(task.name).toBe('Draft title');
    expect(task.startDate).toEqual(new Date(2027, 2, 4));
    expect(task.contentLinkChanges.task_definition.unitContentSiteId).toBeNull();
    expect(task.needsResourceFile).toBe(true);
    expect(task.originalJson.due_date).toBe('2027-03-28');
    task.contentLinkChanges = {};
    expect(task.hasChanges(service.mapping)).toBe(true);
    task.updateFromJson({name: 'Chart a trail', start_date: '2027-03-01'}, service.mapping);
    expect(task.hasChanges(service.mapping)).toBe(false);
  });

  it('sends only the default range when dragging a bar without flexible dates', () => {
    unit.allowFlexibleDates = false;
    task.setGradeStartDate(credit.value, new Date(2027, 2, 4));
    editor.saveDateChange({
      task,
      field: 'range',
      value: {start: new Date(2027, 2, 8), target: new Date(2027, 2, 14)},
    });
    expect(put.mock.calls[0][1]).toEqual({
      task_def: {start_date: '2027-03-08', target_date: '2027-03-14'},
    });
    response.next({start_date: '2027-03-08', target_date: '2027-03-14'});
    response.complete();
    expect(task.gradeStartDate(credit.value)).toEqual(new Date(2027, 2, 4));
  });

  it('resets just the selected grade and keeps the remaining overrides clean', () => {
    const remaining = {target_grade: 2, start_date: '2027-03-05'};
    task.updateFromJson(
      {grade_due_dates: [{target_grade: 1, target_due_date: '2027-03-12'}, remaining]},
      service.mapping,
    );
    task.setOriginalSaveData(service.mapping);
    editor.saveDateChange({task, grade: credit, field: 'reset', value: null});
    expect(put.mock.calls[0][1]).toEqual({task_def: {grade_due_dates: [{target_grade: 1}]}});
    response.next({grade_due_dates: [remaining]});
    response.complete();
    expect(task.gradeDueDates.map((row) => row.targetGrade)).toEqual([2]);
    expect(task.hasChanges(service.mapping)).toBe(false);
    expect(task.toJson(service.mapping)).not.toHaveProperty('task_def.grade_due_dates');
  });

  it('restores dates after an error and leaves the task draft intact', () => {
    const original = task.dueDate;
    editor.setFeedbackDeadline(task, new Date(2027, 2, 28));
    task.description = 'Work in progress';
    response.error('Update failed');
    expect(task.dueDate).toBe(original);
    expect(task.description).toBe('Work in progress');
    expect(editor.savingDates.has(task.id)).toBe(false);
  });
});
