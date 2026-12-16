import {beforeEach, describe, expect, it} from 'vitest';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ActivatedRoute} from '@angular/router';
import {Project} from 'src/app/api/models/project';
import {Unit} from 'src/app/api/models/unit';
import {ProjectService} from 'src/app/api/services/project.service';
import {UnitRoleService} from 'src/app/api/services/unit-role.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {UserService} from 'src/app/api/services/user.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {CreateNewUnitModal} from '../../modals/create-new-unit-modal/create-new-unit-modal.component';
import {FUnitsComponent} from './units.component';

const emptyProvider = {};

describe('FUnitsComponent', () => {
  let component: FUnitsComponent;
  let fixture: ComponentFixture<FUnitsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FUnitsComponent],
      providers: [
        {provide: CreateNewUnitModal, useValue: emptyProvider},
        {provide: GlobalStateService, useValue: emptyProvider},
        {provide: ProjectService, useValue: emptyProvider},
        {provide: UnitRoleService, useValue: emptyProvider},
        {provide: UnitService, useValue: emptyProvider},
        {provide: UserService, useValue: {currentUser: {role: 'Admin'}}},
        {provide: ActivatedRoute, useValue: emptyProvider},
        {provide: AlertService, useValue: emptyProvider},
      ],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .overrideComponent(FUnitsComponent, {set: {template: ''}})
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FUnitsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('omits project stubs without a unit from the student table', () => {
    component.mode = 'student';
    const unit = new Unit();
    unit.code = 'FIT1000';
    unit.name = 'Example unit';
    const project = new Project(unit);
    project.id = 1;
    const stub = new Project();
    stub.id = 2;

    expect(component.mapUnitOrProjectsToColumns([stub, project])).toEqual([
      expect.objectContaining({id: 1, unit_code: 'FIT1000'}),
    ]);
  });

  it('lists modules separately from teaching units in administration', () => {
    const teaching = Object.assign(new Unit(), {id: 1, code: 'FIT1000'});
    const module = Object.assign(new Unit(), {id: 2, code: 'GIT', learningModule: true});

    component.mode = 'modules';
    expect(component.mapUnitOrProjectsToColumns([teaching, module]).map(({id}) => id)).toEqual([2]);

    component.mode = 'admin';
    expect(component.mapUnitOrProjectsToColumns([teaching, module]).map(({id}) => id)).toEqual([1]);
  });
});
