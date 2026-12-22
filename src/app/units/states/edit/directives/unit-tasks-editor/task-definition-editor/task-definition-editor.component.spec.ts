import {beforeEach, describe, expect, it, vi} from 'vitest';
import {CommonModule} from '@angular/common';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {MatNativeDateModule} from '@angular/material/core';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {of} from 'rxjs';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {GradeService} from 'src/app/common/services/grade.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {TaskDefinitionDatesComponent} from './task-definition-dates/task-definition-dates.component';
import {TaskDefinitionEditorComponent} from './task-definition-editor.component';
import {TaskDefinitionGeneralComponent} from './task-definition-general/task-definition-general.component';
import {TaskDefinitionSubmissionDateComponent} from './task-definition-submission-date/task-definition-submission-date.component';
import {TaskDefinitionWhoComponent} from './task-definition-who/task-definition-who.component';

describe('TaskDefinitionEditorComponent', () => {
  let fixture: ComponentFixture<TaskDefinitionEditorComponent>;
  let unit: Unit;
  let root: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        TaskDefinitionEditorComponent,
        TaskDefinitionGeneralComponent,
        TaskDefinitionDatesComponent,
        TaskDefinitionSubmissionDateComponent,
        TaskDefinitionWhoComponent,
      ],
      imports: [
        CommonModule,
        FormsModule,
        MatInputModule,
        MatSelectModule,
        MatDatepickerModule,
        MatNativeDateModule,
      ],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {provide: TaskDefinitionService, useValue: {}},
        {provide: AlertService, useValue: {}},
        {
          provide: GradeService,
          useValue: {gradeViewDataFor: () => [{value: 0, viewValue: 'Pass'}]},
        },
        {provide: DoubtfireConstants, useValue: {IsOverseerEnabled: of(false)}},
      ],
    });
    fixture = TestBed.createComponent(TaskDefinitionEditorComponent);
    root = fixture.nativeElement;
    unit = new Unit();
    unit.inheritedRecords = {TaskDefinition: [5]};
    vi.spyOn(unit, 'hasGroupwork').mockReturnValue(true);
    fixture.componentRef.setInput('unit', unit);
  });

  async function select(id: number, moduleTaskDefinitionId?: number) {
    fixture.componentRef.setInput(
      'taskDefinition',
      Object.assign(new TaskDefinition(unit), {
        id,
        moduleTaskDefinitionId,
        abbreviation: '1.1P',
        name: 'Update your mentor',
        targetGrade: 0,
        weighting: 4,
        submissionOpensOn: new Date(2027, 2, 1),
      }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('keeps the same sections and locks only Program fields when switching tasks', async () => {
    const sections = () =>
      Array.from(root.querySelectorAll('section'), (section) => section.dataset.sectionId);
    const controls = () =>
      Array.from(
        root.querySelectorAll<HTMLInputElement>(
          'input, textarea, [data-section-id="submission-open-date"] button, [data-section-id="due-dates"] button',
        ),
      );
    await select(6);
    const localSections = sections();
    expect(localSections).toContain('task-details');
    expect(localSections).toContain('due-dates');
    expect(controls().every((control) => !control.disabled)).toBe(true);

    await select(5);
    expect(sections()).toEqual(localSections);
    expect(root.textContent).not.toContain('Managed in the learning module');
    expect(root.querySelector<HTMLInputElement>('input[type="number"]').value).toBe('4');
    expect(controls().every((control) => control.disabled)).toBe(true);
    expect(
      root.querySelector('f-task-definition-general mat-select').getAttribute('aria-disabled'),
    ).toBe('true');
    const [group, stream] = root.querySelectorAll('f-task-definition-who mat-select');
    expect(group.getAttribute('aria-disabled')).toBe('true');
    expect(stream.getAttribute('aria-disabled')).toBe('false');
    expect(root.querySelector('f-task-definition-who f-setting-toggle')).toHaveProperty(
      'disabled',
      true,
    );
    for (const selector of [
      'f-learning-outcome-editor',
      'f-task-definition-upload',
      'f-task-definition-resources',
      'f-task-definition-discussion-prompts',
      'f-task-definition-scorm',
      'f-task-definition-options',
    ]) {
      expect(root.querySelector(selector)).toHaveProperty('readOnly', true);
    }
    expect(root.querySelector('f-task-definition-prerequisites')).toHaveProperty('readOnly', false);

    await select(6);
    expect(controls().every((control) => !control.disabled)).toBe(true);
    expect(root.querySelector('f-task-definition-upload')).toHaveProperty('readOnly', false);
  });

  it('keeps dates and weighting editable for learning module tasks', async () => {
    await select(6, 1);
    expect(root.querySelector<HTMLInputElement>('input[type="number"]').disabled).toBe(false);
    expect(root.querySelector<HTMLInputElement>('f-task-definition-dates input').disabled).toBe(
      false,
    );
    expect(root.querySelector('f-task-definition-prerequisites')).toHaveProperty('readOnly', true);
  });
});
