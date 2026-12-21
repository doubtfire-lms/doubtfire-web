import {describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {SettingToggleComponent} from 'src/app/common/setting-toggle/setting-toggle.component';
import {TaskDefinitionOptionsComponent} from './task-definition-options.component';

describe('TaskDefinitionOptionsComponent', () => {
  it.each([
    {kind: 'learning module', learningModule: true, moduleTaskDefinitionId: null, disabled: true},
    {kind: 'imported', learningModule: false, moduleTaskDefinitionId: 12, disabled: true},
    {kind: 'local', learningModule: false, moduleTaskDefinitionId: null, disabled: false},
  ])(
    'sets the portfolio-only toggle for a $kind task',
    ({learningModule, moduleTaskDefinitionId, disabled}) => {
      TestBed.configureTestingModule({
        declarations: [TaskDefinitionOptionsComponent],
        imports: [FormsModule, MatFormFieldModule, MatInputModule, SettingToggleComponent],
        providers: [{provide: ConfirmationModalService, useValue: {}}],
      });
      const fixture = TestBed.createComponent(TaskDefinitionOptionsComponent);
      fixture.componentRef.setInput('taskDefinition', {
        unit: {learningModule},
        moduleTaskDefinitionId,
        assessInPortfolioOnly: false,
      });
      fixture.detectChanges();

      const toggle: HTMLButtonElement = fixture.nativeElement.querySelector(
        'f-setting-toggle[label="Assess in Portfolio Only"] [role="switch"]',
      );
      expect(toggle.disabled).toBe(disabled);
    },
  );
});
