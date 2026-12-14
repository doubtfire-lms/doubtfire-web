import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MatSelect, MatSelectChange} from '@angular/material/select';
import {Subject, of} from 'rxjs';
import {Unit} from 'src/app/api/models/unit';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {TeachingPeriodService} from 'src/app/api/services/teaching-period.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {TaskSubmissionService} from 'src/app/common/services/task-submission.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {D2lUnitDetailsModal} from './d2l-details-form/d2l-unit-details-form.component';
import {UnitDetailsEditorComponent} from './unit-details-editor.component';

describe('UnitDetailsEditorComponent definition changes', () => {
  const current = Object.assign(new UnitDefinition(), {id: 51, version: 'v1'});
  const target = Object.assign(new UnitDefinition(), {id: 52, version: 'v2'});
  const show = vi.fn<ConfirmationModalService['show']>();
  const assignUnit = vi.fn<CompetencyService['assignUnit']>();
  const unassignUnit = vi.fn<CompetencyService['unassignUnit']>();
  const error = vi.fn();
  let component: UnitDetailsEditorComponent;

  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({
      providers: [
        UnitDetailsEditorComponent,
        ...[
          TeachingPeriodService,
          TaskDefinitionService,
          DoubtfireConstants,
          TaskSubmissionService,
          D2lUnitDetailsModal,
          UnitService,
        ].map((provide) => ({provide, useValue: {}})),
        {provide: CompetencyService, useValue: {assignUnit, unassignUnit}},
        {provide: ConfirmationModalService, useValue: {show}},
        {provide: AlertService, useValue: {error, success: vi.fn()}},
      ],
    });
    component = TestBed.inject(UnitDetailsEditorComponent);
    component.unit = Object.assign(new Unit(), {
      id: 10,
      code: 'KITE101',
      unitDefinitionId: current.id,
      unitDefinition: current,
    });
    component.unitDefinitionId = current.id;
    component.unitDefinitionOptions = [current, target];
    component.unitDefinitionLoading = false;
  });

  function selectVersion(id: number | null): MatSelect {
    const select = {value: id} as MatSelect;
    component.setUnitDefinition(new MatSelectChange(select, id));
    return select;
  }

  it('keeps the current version until the user confirms and the save succeeds', () => {
    const pending: Subject<Unit> = new Subject();
    assignUnit.mockReturnValue(pending);
    const select = selectVersion(target.id);

    expect(show).toHaveBeenCalledWith(
      'Change unit definition version?',
      'Move this KITE101 offering from version v1 to version v2?',
      expect.any(Function),
      undefined,
      'Change version',
    );
    expect(select.value).toBe(current.id);
    expect(assignUnit).not.toHaveBeenCalled();

    show.mock.calls[0][2]();
    expect(assignUnit).toHaveBeenCalledWith(component.unit.id, target.id);
    expect(component.unitDefinitionId).toBe(current.id);

    pending.next(Object.assign(new Unit(), {unitDefinitionId: target.id, unitDefinition: target}));
    pending.complete();
    expect(component.unitDefinitionId).toBe(target.id);
  });

  it('keeps the linked version when a confirmed move fails', () => {
    const pending: Subject<Unit> = new Subject();
    assignUnit.mockReturnValue(pending);
    selectVersion(target.id);
    show.mock.calls[0][2]();
    pending.error('Could not save');

    expect(component.unitDefinitionId).toBe(current.id);
    expect(component.unitDefinitionSaving).toBe(false);
    expect(error).toHaveBeenCalled();
  });

  it('allows unlinking directly', () => {
    unassignUnit.mockReturnValue(of(Object.assign(new Unit(), {unitDefinitionId: null})));

    selectVersion(null);

    expect(show).not.toHaveBeenCalled();
    expect(unassignUnit).toHaveBeenCalledWith(component.unit.id);
    expect(component.unitDefinitionId).toBeNull();
  });
});
