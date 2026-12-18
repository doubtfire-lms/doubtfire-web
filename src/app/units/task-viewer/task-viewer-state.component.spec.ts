import {beforeEach, describe, expect, it} from 'vitest';
import {CommonModule} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatDialog} from '@angular/material/dialog';
import {MatMenuModule} from '@angular/material/menu';
import {MatTableModule} from '@angular/material/table';
import {MatTabsModule} from '@angular/material/tabs';
import {NavigationEnd, Router, RouterLink, provideRouter} from '@angular/router';
import {RouterTestingHarness} from '@angular/router/testing';
import {filter, firstValueFrom, of} from 'rxjs';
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
import {FUnitTaskListComponent} from './directives/unit-task-list/unit-task-list.component';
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
        FUnitTaskListComponent,
        SubmissionFileUploadComponent,
        TaskDescriptionCardComponent,
        TaskIlosCardComponent,
        TaskPrerequisitesCardComponent,
        TaskDefinitionPrerequisitesComponent,
        MarkedPipe,
      ],
      imports: [
        CommonModule,
        MatAutocompleteModule,
        MatMenuModule,
        MatTableModule,
        MatTabsModule,
        RouterLink,
      ],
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
            children: [
              {path: 'tasks', component: TaskViewerStateComponent},
              {path: 'tasks/:taskAbbreviation', component: TaskViewerStateComponent},
            ],
          },
        ]),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });
    harness = await RouterTestingHarness.create();
    viewer = await harness.navigateByUrl('/units/12/tasks', TaskViewerStateComponent);
  });

  async function render() {
    harness.detectChanges();
    await harness.fixture.whenStable();
    harness.detectChanges();
    return harness.routeNativeElement;
  }

  function select(task: TaskDefinition) {
    viewer.selectedTaskDefinition$.next(task);
    return render();
  }

  async function navigateByClick(element: HTMLElement) {
    const navigation = firstValueFrom(
      TestBed.inject(Router).events.pipe(filter((event) => event instanceof NavigationEnd)),
    );
    element.click();
    await navigation;
    return render();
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

  it('keeps Task Sheet selected across linked content, missing sheets and PDFs', async () => {
    definition.hasTaskSheet = true;
    definition.contentLink = Object.assign(new UnitContentLink(unit), {
      unitContentSiteId: 9,
      route: '/chart',
    });
    const page = await select(definition);
    expect(page.querySelector('f-task-description-card')?.textContent).not.toContain('Task Sheet');
    const tabs = page.querySelectorAll<HTMLElement>('[role="tab"]');
    expect(tabs).toHaveLength(2);
    expect(page.querySelector('f-task-details-view')?.closest('mat-tab-group')).toBeNull();
    expect(page.querySelector('f-unit-content-viewer')).toBeNull();
    tabs[1].click();
    await render();
    expect(page.querySelector('f-task-details-view')).toBeNull();
    expect(page.querySelector('f-unit-content-viewer')).not.toBeNull();
    expect(page.querySelector('f-pdf-viewer')).toBeNull();
    expect(page.querySelector('f-task-sheet-view')?.closest('mat-tab-group')).toBeNull();

    await select(new TaskDefinition(unit));
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(tabs[1].getAttribute('aria-disabled')).not.toBe('true');
    expect(page.querySelector('f-unit-content-viewer')).toBeNull();
    expect(page.querySelector('f-task-sheet-view mat-icon')?.textContent).toContain(
      'subtitles_off',
    );
    expect(page.textContent).toContain('No task sheet available');

    const pdf = new TaskDefinition(unit);
    pdf.hasTaskSheet = true;
    pdf.getTaskPDFUrl = () => '/route.pdf';
    await select(pdf);
    expect(page.querySelector('f-pdf-viewer')).not.toBeNull();
    expect(page.textContent).not.toContain('No task sheet available');
  });

  it('keeps the sheet open when choosing another task via the mobile back link', async () => {
    unit.taskDefinitionCache.add(definition);
    unit.taskDefinitionCache.add(
      Object.assign(new TaskDefinition(unit), {id: 3, abbreviation: 'C', name: 'Draw a map'}),
    );
    await harness.navigateByUrl('/units/12/tasks/B');
    const page = await render();
    page.querySelectorAll<HTMLElement>('[role="tab"]')[1].click();
    await render();
    const list = await navigateByClick(
      page.querySelector<HTMLElement>('[aria-label="Back to task list"]'),
    );
    const tasks = Array.from(list.querySelectorAll<HTMLElement>('mat-list-item'));
    const next = await navigateByClick(
      tasks.find((task) => task.textContent.includes('Draw a map')),
    );
    expect(next.querySelector('main')?.textContent).toContain('Draw a map');
    expect(next.querySelector('f-task-sheet-view')?.textContent).toContain(
      'No task sheet available',
    );
  });
});
