import DOMPurify from 'dompurify';
import {describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MatDialog} from '@angular/material/dialog';
import {of} from 'rxjs';
import {OverseerAssessmentService} from 'src/app/api/services/overseer-assessment.service';
import {OverseerStepResultService} from 'src/app/api/services/overseer-step-result.service';
import {SubmissionHistoryService} from 'src/app/api/services/submission-history.service';
import {UserService} from 'src/app/api/services/user.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {TaskOverseerReportComponent} from './task-overseer-report.component';

describe('TaskOverseerReportComponent', () => {
  it('filters ANSI output without stripping DOCX layout styles after leaving History', () => {
    const output = '\x1b[31mred\x1b[0m\x1b[8mhidden\x1b[0m';
    TestBed.configureTestingModule({
      declarations: [TaskOverseerReportComponent],
      providers: [
        {provide: SubmissionHistoryService, useValue: {queryForTask: () => of([])}},
        {provide: OverseerAssessmentService, useValue: {queryForTask: () => of([])}},
        {provide: OverseerStepResultService, useValue: {}},
        {provide: AlertService, useValue: {}},
        {provide: MatDialog, useValue: {}},
        {provide: UserService, useValue: {}},
      ],
    }).overrideComponent(TaskOverseerReportComponent, {
      set: {template: `<code [innerHTML]="renderOutput('${output}')"></code>`},
    });

    const fixture = TestBed.createComponent(TaskOverseerReportComponent);
    fixture.detectChanges();
    const report = fixture.nativeElement as HTMLElement;
    expect(report.querySelector('span').style.color).toBeTruthy();
    expect(report.textContent).toContain('hidden');
    expect(report.querySelector('[style*="display"]')).toBeNull();
    fixture.destroy();

    const page = document.createElement('section');
    page.style.padding = '36pt';
    const logo = document.createElement('img');
    logo.style.width = '121.63pt';
    page.append(logo);
    DOMPurify.sanitize(page, {IN_PLACE: true});
    expect(page.style.padding).toBe('36pt');
    expect(logo.style.width).toBe('121.63pt');
  });
});
