import {beforeEach, describe, expect, it} from 'vitest';
import {CommonModule} from '@angular/common';
import {provideHttpClient} from '@angular/common/http';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {MatTableModule} from '@angular/material/table';
import {By} from '@angular/platform-browser';
import {of} from 'rxjs';
import {
  Group,
  GroupSet,
  GroupSetService,
  ProjectService,
  Tutorial,
  TutorialStream,
  TutorialStreamService,
  Unit,
  UnitRole,
  UnitRoleService,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {GroupService} from 'src/app/api/services/group.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {FileUploaderComponent} from 'src/app/common/file-uploader/file-uploader.component';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {CsvResultModalService} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {TutorNotesModalService} from 'src/app/common/modals/tutor-notes-modal/tutor-notes-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {GroupSelectorComponent} from 'src/app/groups/group-selector/group-selector.component';
import {GroupSetManagerComponent} from 'src/app/groups/group-set-manager/group-set-manager.component';
import {UnitTutorialModalService} from '../modals/unit-tutorial-modal/unit-tutorial-modal.service';
import {UnitGroupSetEditorComponent} from '../states/edit/directives/unit-group-set-editor/unit-group-set-editor.component';
import {BulkImportStaffModalService} from '../states/edit/directives/unit-staff-editor/bulk-import-staff-modal/bulk-import-staff-modal.service';
import {UnitStaffEditorComponent} from '../states/edit/directives/unit-staff-editor/unit-staff-editor.component';
import {UnitTutorialsListComponent} from '../states/edit/directives/unit-tutorials-list/unit-tutorials-list.component';

describe('Child Unit administration', () => {
  let unit: Unit;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        UnitGroupSetEditorComponent,
        GroupSelectorComponent,
        GroupSetManagerComponent,
        FileUploaderComponent,
        UnitStaffEditorComponent,
        UnitTutorialsListComponent,
      ],
      imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        MatTableModule,
        MatInputModule,
        MatSelectModule,
        MatAutocompleteModule,
        MatButtonToggleModule,
        MatSlideToggleModule,
      ],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        provideHttpClient(),
        {provide: DoubtfireConstants, useValue: {ExternalName: of('Studio')}},
        {provide: ProjectService, useValue: {loadStudents: () => of([])}},
        ...[
          GroupService,
          GroupSetService,
          UserService,
          FileDownloaderService,
          CsvResultModalService,
          AlertService,
          ConfirmationModalService,
          TutorNotesModalService,
          BulkImportStaffModalService,
          UnitRoleService,
          TutorialStreamService,
          UnitTutorialModalService,
        ].map((provide) => ({provide, useValue: {}})),
      ],
    });
    unit = new Unit();
    unit.programId = 7;
  });

  function disabledButtons(root: HTMLElement, selector: string) {
    return Array.from(
      root.querySelectorAll<HTMLButtonElement>(selector),
      (button) => button.disabled,
    );
  }

  it('keeps group configuration visible, permits membership changes and unlocks local sets', async () => {
    unit.inheritedRecords = {GroupSet: [1], Group: [10]};
    for (const id of [1, 2]) {
      const groupSet = Object.assign(new GroupSet(unit), {
        id,
        name: 'Set ' + id,
        groupCSVUploadUrl: () => '/groups',
        groupStudentCSVUploadUrl: () => '/members',
      });
      groupSet.groupsCache.add(
        Object.assign(new Group(unit), {
          id: id * 10,
          name: 'Team ' + id,
          groupSet,
          tutorial: {abbreviation: 'Lab'},
        }),
      );
      unit.groupSetsCache.add(groupSet);
    }

    const fixture = TestBed.createComponent(UnitGroupSetEditorComponent);
    fixture.componentRef.setInput('unit', unit);
    fixture.componentRef.setInput('unitRole', new UnitRole());
    const root: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(disabledButtons(root, 'mat-card-content > table .mat-column-actions button')).toEqual([
      true,
      true,
      true,
      false,
      false,
      false,
    ]);
    expect(disabledButtons(root, 'f-group-selector .mat-column-actions button')).toEqual([
      true,
      true,
      true,
    ]);
    expect(
      disabledButtons(root, 'f-group-selector mat-card-header button[mat-raised-button]'),
    ).toEqual([true]);
    expect(disabledButtons(root, 'f-file-uploader button')).toEqual([true, false]);
    expect(disabledButtons(root, 'mat-card-actions button')).toEqual([false, false, false]);

    root.querySelector<HTMLElement>('f-group-selector tr[mat-row]').click();
    fixture.detectChanges();
    expect(
      disabledButtons(root, 'f-group-set-manager > div > mat-card mat-card-title button'),
    ).toEqual([true]);
    expect(
      root.querySelector<HTMLInputElement>('mat-card-footer input[placeholder^="Enter student"]')
        .disabled,
    ).toBe(false);

    const rows = root.querySelectorAll<HTMLElement>('mat-card-content > table td.mat-column-name');
    rows[1].click();
    fixture.detectChanges();
    expect(disabledButtons(root, 'f-group-selector .mat-column-actions button')).toEqual([
      false,
      false,
      false,
    ]);
    expect(disabledButtons(root, 'f-file-uploader button')).toEqual([false, false]);

    root.querySelector<HTMLButtonElement>('f-file-uploader button').click();
    fixture.detectChanges();
    const dropdown = fixture.debugElement.query(By.css('f-group-selector mat-select'));
    dropdown.triggerEventHandler('ngModelChange', unit.groupSets[0]);
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedGroupSet).toBe(unit.groupSets[0]);
    expect(disabledButtons(root, 'f-file-uploader button')).toEqual([true, false]);
    expect(root.querySelector('f-file-uploader input[type="file"]')).toBeNull();
  });

  it('lets students join shared groups without creating or renaming them', () => {
    unit.inheritedRecords = {GroupSet: [1], Group: [10]};
    const groupSet = Object.assign(new GroupSet(unit), {id: 1, name: 'Teams'});
    const group = Object.assign(new Group(unit), {
      id: 10,
      name: 'Cedar',
      groupSet,
      tutorial: {abbreviation: 'Lab'},
    });
    groupSet.groupsCache.add(group);
    unit.groupSetsCache.add(groupSet);
    const fixture = TestBed.createComponent(GroupSetManagerComponent);
    fixture.componentRef.setInput('unit', unit);
    fixture.componentRef.setInput('selectedGroupSet', groupSet);
    fixture.componentRef.setInput('project', {inGroup: () => false});
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(disabledButtons(root, 'f-group-selector mat-card-header button')).toEqual([true]);
    expect(disabledButtons(root, '.mat-column-actions button')).toEqual([false]);
    expect(root.querySelector('.mat-column-actions button').textContent.trim()).toBe('Join');
    fixture.componentInstance.newGroupSelected(group);
    fixture.detectChanges();
    expect(disabledButtons(root, 'mat-card-title button')).toEqual([true]);
  });

  it('locks the inherited stream and tutorial but leaves local tutorials editable', () => {
    unit.inheritedRecords = {TutorialStream: [1], Tutorial: [2]};
    const stream = Object.assign(new TutorialStream(), {id: 1, name: 'Lab', abbreviation: 'L'});
    for (const id of [2, 3]) {
      unit.tutorialsCache.add(Object.assign(new Tutorial(unit), {id, tutorialStream: stream}));
    }
    const fixture = TestBed.createComponent(UnitTutorialsListComponent);
    fixture.componentRef.setInput('unit', unit);
    fixture.componentRef.setInput('stream', stream);
    fixture.detectChanges();
    expect(disabledButtons(fixture.nativeElement, 'button')).toEqual([true, true, false, false]);
  });

  it('only locks the staff changes that would remove access granted by the Program', async () => {
    unit.inheritedRecords = {UnitRole: [1, 2, 3]};
    unit.programStaffRoles = {1: 'Convenor', 2: 'Tutor'};
    for (const id of [1, 2, 3, 4]) {
      unit.staffCache.add(
        Object.assign(new UnitRole(), {id, role: 'Convenor', user: {name: 'Staff ' + id}}),
      );
    }
    const fixture = TestBed.createComponent(UnitStaffEditorComponent);
    fixture.componentRef.setInput('unit', unit);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const root = fixture.nativeElement;
    expect(disabledButtons(root, 'mat-button-toggle[value="Tutor"] button')).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(disabledButtons(root, '.mat-column-observer-only button')).toEqual([
      true,
      true,
      false,
      false,
    ]);
    expect(disabledButtons(root, '.mat-column-actions button[color="warn"]')).toEqual([
      true,
      true,
      true,
      false,
    ]);
    expect(disabledButtons(root, '.mat-column-main-convenor button')).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(disabledButtons(root, '.mat-column-overflow-marking button')).toEqual([
      false,
      false,
      false,
      false,
    ]);
  });
});
