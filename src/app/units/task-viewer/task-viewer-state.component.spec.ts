import {beforeEach, describe, expect, it} from 'vitest';
import {CommonModule} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatDialog} from '@angular/material/dialog';
import {MatTableModule} from '@angular/material/table';
import {MatTabsModule} from '@angular/material/tabs';
import {RouterLink, provideRouter} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {of} from 'rxjs';
import {LearningOutcome, TaskDefinition, Unit} from 'src/app/api/models/doubtfire-model';
import {TaskPrerequisite} from 'src/app/api/models/task-prerequisite';
import {UnitContentLink} from 'src/app/api/models/unit-content-link';
import {TaskDefinitionService} from 'src/app/api/services/task-definition.service';
import {TaskPrerequisiteService} from 'src/app/api/services/task-prerequisite.service';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {MarkedPipe} from 'src/app/common/pipes/marked.pipe';
import {AlertService} from 'src/app/common/services/alert.service';
import {SubmissionFileUploadComponent} from 'src/app/common/submission-file-upload/submission-file-upload.component';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {TaskDescriptionCardComponent} from 'src/app/projects/states/dashboard/directives/task-dashboard/directives/task-description-card/task-description-card.component';
import {TaskIlosCardComponent} from 'src/app/projects/states/dashboard/directives/task-dashboard/directives/task-ilos-card/task-ilos-card.component';
import {TaskPrerequisitesCardComponent} from 'src/app/projects/states/dashboard/directives/task-dashboard/directives/task-prerequisites-card/task-prerequisites-card.component';
import {TaskDefinitionPrerequisitesComponent} from '../states/edit/directives/unit-tasks-editor/task-definition-editor/task-definition-prerequisites/task-definition-prerequisites.component';
import {FTaskDetailsViewComponent} from './directives/task-details-view/task-details-view.component';
import {FTaskSheetViewComponent} from './directives/task-sheet-view/task-sheet-view.component';
import {TaskViewerStateComponent} from './task-viewer-state.component';

describe('Staff task viewer', () => {
  let harness: RouterTestingHarness;
  let viewer: TaskViewerStateComponent;
  let unit: Unit;
  let definition: TaskDefinition;

  beforeEach(async () => {
    unit = Object.assign(new Unit(), {id: 12, allowFlexibleDates: true});
    definition = Object.assign(new TaskDefinition(unit), {
      id: 2,
      name: 'Chart a route',
      abbreviation: 'B',
      targetGrade: 0,
      targetDate: new Date(2027, 2, 8),
    });
    TestBed.configureTestingModule({
      declarations: [
        TaskViewerStateComponent,
        FTaskDetailsViewComponent,
        FTaskSheetViewComponent,
        SubmissionFileUploadComponent,
        TaskDescriptionCardComponent,
        TaskIlosCardComponent,
        TaskPrerequisitesCardComponent,
        TaskDefinitionPrerequisitesComponent,
        MarkedPipe,
      ],
      imports: [CommonModule, MatAutocompleteModule, MatTableModule, MatTabsModule, RouterLink],
      providers: [
        {provide: AlertService, useValue: {}},
        {provide: TaskDefinitionService, useValue: {}},
        {provide: TaskPrerequisiteService, useValue: {loadForTask: () => of([])}},
        {provide: FileDownloaderService, useValue: {}},
        {provide: HttpClient, useValue: {}},
        {provide: MatDialog, useValue: {}},
        {provide: DoubtfireConstants, useValue: {}},
        provideRouter([
          {
            path: 'units/:unitId',
            data: {unit},
            children: [{path: 'tasks', component: TaskViewerStateComponent}],
          },
        ]),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });
    harness = await RouterTestingHarness.create();
    viewer = await harness.navigateByUrl('/units/12/tasks', TaskViewerStateComponent);
  });

  async function select(task: TaskDefinition) {
    viewer.selectedTaskDefinition$.next(task);
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    return harness.routeNativeElement;
  }

  it('shows the task description, prerequisites, outcomes and uploads without student data', async () => {
    const link = new TaskPrerequisite({
      taskDefinitionId: 2,
      prerequisiteId: 1,
      taskStatus: 'discuss',
    });
    link.prerequisite = Object.assign(new TaskDefinition(unit), {
      abbreviation: 'A',
      name: 'Read a map',
    });
    definition.taskPrerequisitesCache.add(Object.assign(link, {id: 3}));
    definition.learningOutcomesCache.add(
      Object.assign(new LearningOutcome(), {
        id: 4,
        abbreviation: 'LO1',
        fullOutcomeDescription: 'Use a compass',
      }),
    );
    definition.uploadRequirements = [{key: 'file0', name: 'route.pdf', type: 'document'}];
    const page = await select(definition);

    expect(page.querySelector('f-task-description-card')?.textContent).toContain('Chart a route');
    const prerequisites = page.querySelector('f-task-definition-prerequisites');
    expect(prerequisites.textContent).toContain('A Read a map');
    expect(prerequisites.textContent).toContain('Required Status');
    expect(prerequisites.textContent).not.toContain('Current Status');
    expect(prerequisites.querySelector('status-icon')).not.toBeNull();
    expect(prerequisites.querySelector('mat-select')).toBeNull();
    expect(page.textContent).toContain('Use a compass');
    const requirements = page.querySelector('f-submission-file-upload');
    expect(requirements.textContent).toContain('route.pdf');
    expect(requirements.textContent).toContain('PDF file');
    expect(requirements.textContent).not.toContain('Drop');
    expect(requirements.querySelector('input, button')).toBeNull();

    await select(new TaskDefinition(unit));
    expect(page.querySelector('f-task-prerequisites-card')).toBeNull();
    expect(page.textContent).not.toContain('Use a compass');
    expect(page.querySelector('f-submission-file-upload')).toBeNull();
  });

  it('opens linked content on demand and returns to details for a task without a sheet', async () => {
    definition.contentLink = Object.assign(new UnitContentLink(unit), {
      unitContentSiteId: 9,
      route: '/chart',
    });
    const page = await select(definition);
    const tabs = page.querySelectorAll<HTMLElement>('[role="tab"]');
    expect(tabs).toHaveLength(2);
    expect(page.querySelector('f-task-details-view')?.closest('mat-tab-group')).toBeNull();
    expect(page.querySelector('f-unit-content-viewer')).toBeNull();
    tabs[1].click();
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    expect(page.querySelector('f-task-details-view')).toBeNull();
    expect(page.querySelector('f-unit-content-viewer')).not.toBeNull();
    expect(page.querySelector('f-task-sheet-view')?.closest('mat-tab-group')).toBeNull();

    await select(new TaskDefinition(unit));
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-disabled')).toBe('true');
    expect(page.querySelector('f-unit-content-viewer')).toBeNull();
  });
});
