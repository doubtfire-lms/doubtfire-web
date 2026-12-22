import {beforeEach, describe, expect, it, vi} from 'vitest';
import {HttpClient} from '@angular/common/http';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {MatDialog} from '@angular/material/dialog';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {of} from 'rxjs';
import {TaskDefinition} from 'src/app/api/models/task-definition';
import {Unit} from 'src/app/api/models/unit';
import {UnitContentLink, UnitContentSite} from 'src/app/api/models/unit-content-link';
import {LearningOutcomeService} from 'src/app/api/services/learning-outcome.service';
import {OverseerStepService} from 'src/app/api/services/overseer-step.service';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {TaskPrerequisiteService} from 'src/app/api/services/task-prerequisite.service';
import {UnitContentLinkService} from 'src/app/api/services/unit-content-link.service';
import {UnitContentSiteService} from 'src/app/api/services/unit-content-site.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {TaskDefinitionResourcesComponent} from './task-definition-resources.component';

describe('Task sheet and resource sources', () => {
  let fixture: ComponentFixture<TaskDefinitionResourcesComponent>;
  let editor: TaskDefinitionResourcesComponent;
  let task: TaskDefinition;
  let service: TaskDefinitionService;
  const site = new UnitContentSite({id: 7, name: 'Atlas', filePaths: ['/map.csv']});
  const getForUnit = vi.fn(() =>
    of([site, new UnitContentSite({id: 9, filePaths: ['/notes.txt']})]),
  );

  beforeEach(() => {
    getForUnit.mockClear();
    TestBed.configureTestingModule({
      declarations: [TaskDefinitionResourcesComponent],
      imports: [FormsModule, MatInputModule, MatSelectModule],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        TaskDefinitionService,
        UnitContentLinkService,
        {provide: HttpClient, useValue: {}},
        {provide: LearningOutcomeService, useValue: {}},
        {provide: OverseerStepService, useValue: {}},
        {provide: TaskPrerequisiteService, useValue: {}},
        {provide: UnitContentSiteService, useValue: {getForUnit}},
        {provide: FileDownloaderService, useValue: {}},
        {provide: AlertService, useValue: {}},
        {provide: MatDialog, useValue: {open: vi.fn()}},
      ],
    });
    service = TestBed.inject(TaskDefinitionService);
    fixture = TestBed.createComponent(TaskDefinitionResourcesComponent);
    editor = fixture.componentInstance;
    task = Object.assign(new TaskDefinition(new Unit()), {id: 5, abbreviation: 'B2'});
    fixture.componentRef.setInput('taskDefinition', task);
  });

  it('keeps downloads available while locking Program resource changes', () => {
    task.unit.inheritedRecords = {TaskDefinition: [task.id]};
    task.hasTaskSheet = true;
    fixture.componentRef.setInput('readOnly', true);
    fixture.detectChanges();

    const root = fixture.nativeElement;
    expect(root.querySelector('mat-select').getAttribute('aria-disabled')).toBe('true');
    expect(root.querySelector('f-file-drop').disabled).toBe(true);
    expect(root.querySelector('button[aria-label^="Delete"]').disabled).toBe(true);
    expect(root.querySelector('button[aria-label^="Download"]').disabled).toBe(false);
  });

  it('uses a saved route ahead of the PDF and only submits the changed source', () => {
    task.hasTaskSheet = true;
    task.contentLink = Object.assign(new UnitContentLink(task.unit), {
      unitContentSiteId: site.id,
      route: '/charts',
      site,
    });
    task.setOriginalSaveData(service.mapping);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[aria-label="Preview task sheet"]')).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('f-file-drop')).toHaveLength(1);
    editor.selectSite('task_definition', null);
    expect(task.hasChanges(service.mapping)).toBe(true);
    expect(task.toJson(service.mapping)).toMatchObject({
      task_def: {content_links: [{context_type: 'task_definition', unit_content_site_id: null}]},
    });
    expect(task.contentLink.route).toBe('/charts');
    editor.selectSite('task_definition', site.id);
    expect(task.hasChanges(service.mapping)).toBe(false);
  });

  it('defaults the sheet route and requires a file that belongs to the selected site', () => {
    fixture.detectChanges();
    editor.selectSite('task_definition', site.id);
    editor.selectSite('task_definition_resource', site.id);
    expect(task.needsResourceFile).toBe(true);
    editor.updateSource('task_definition_resource', site.id, '/map.csv');
    expect(task.needsResourceFile).toBe(false);
    expect(task.toJson(service.mapping)).toMatchObject({
      task_def: {
        content_links: [
          {context_type: 'task_definition', unit_content_site_id: site.id, route: '/tasks/B2'},
          {
            context_type: 'task_definition_resource',
            unit_content_site_id: site.id,
            route: '/map.csv',
          },
        ],
      },
    });
    editor.selectSite('task_definition_resource', 9);
    expect(task.needsResourceFile).toBe(true);
    expect(task.contentLinkChanges.task_definition.route).toBe('/tasks/B2');
  });

  it('shows inherited content without offering local overrides', () => {
    task.moduleTaskDefinitionId = 17;
    task.taskResourceLink = Object.assign(new UnitContentLink(task.unit), {
      unitContentSiteId: site.id,
      route: '/map.csv',
      site,
    });
    fixture.componentRef.setInput('readOnly', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('/map.csv');
    expect(fixture.nativeElement.querySelector('f-file-drop, mat-select')).toBeNull();
    expect(getForUnit).not.toHaveBeenCalled();
  });
});
