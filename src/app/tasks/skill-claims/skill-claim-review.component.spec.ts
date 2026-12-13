import {beforeEach, describe, expect, it, vi} from 'vitest';
import {ProviderToken} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDialog} from '@angular/material/dialog';
import {EMPTY, of, throwError} from 'rxjs';
import {Task} from 'src/app/api/models/task';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {TaskService} from 'src/app/api/services/task.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {SkillClaimReviewComponent} from './skill-claim-review.component';

vi.mock('src/app/app-injector', () => ({
  AppInjector: {get: (token: ProviderToken<unknown>) => TestBed.inject(token)},
}));

describe('SkillClaimReviewComponent', () => {
  let fixture: ComponentFixture<SkillClaimReviewComponent>;
  let task: Task;
  const alerts = {error: vi.fn(), success: vi.fn()};
  const update = vi.fn(() => EMPTY);
  const open = vi.fn();
  const verifySkillClaims = vi.fn<CompetencyService['verifySkillClaims']>();

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [SkillClaimReviewComponent],
      providers: [
        {provide: AlertService, useValue: alerts},
        {provide: TaskService, useValue: {update}},
        {provide: MatDialog, useValue: {open}},
        {provide: CompetencyService, useValue: {taskMappings: () => of([]), verifySkillClaims}},
      ],
    });
    task = Object.assign(new Task(), {
      id: 11,
      project: {id: 12, unit: {id: 13}},
      definition: {id: 14, abbreviation: 'K1', name: 'Kite assembly'},
      status: 'ready_for_feedback',
      skillClaims: [{id: 21, verified_at: null}],
      canReviewSkillClaims: true,
    });
    open.mockReturnValue({afterClosed: () => of([21])});
    fixture = TestBed.createComponent(SkillClaimReviewComponent);
    fixture.componentRef.setInput('task', task);
    fixture.detectChanges();
  });

  it('blocks Discuss and Complete without opening a dialog or sending a status update', async () => {
    await task.updateTaskStatus('discuss');
    await task.updateTaskStatus('complete');
    expect(alerts.error).toHaveBeenCalledTimes(2);
    expect(alerts.error).toHaveBeenCalledWith(
      'You must review the student-selected skills first.',
      6000,
    );
    expect(open).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(verifySkillClaims).not.toHaveBeenCalled();
  });

  it('saves the review separately and sends only the usual fields when marking later', async () => {
    verifySkillClaims.mockReturnValue(of('2026-01-01T12:00:00Z'));
    await fixture.componentInstance.review();
    fixture.detectChanges();
    expect(verifySkillClaims).toHaveBeenCalledWith(12, 14, [21]);
    expect(fixture.nativeElement.textContent).toContain('Skills signed off');
    expect(task.status).toBe('ready_for_feedback');
    expect(task.needsSkillReview).toBe(false);
    expect(update).not.toHaveBeenCalled();
    await task.updateTaskStatus('discuss');
    expect(update).toHaveBeenCalledWith(
      {projectId: 12, taskDefId: 14},
      expect.objectContaining({
        body: {trigger: 'discuss', grade: task.grade, quality_pts: task.qualityPts},
      }),
    );
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('leaves claims pending and Fix available if the reviewer goes back to marking', async () => {
    open.mockReturnValue({afterClosed: () => of(undefined)});
    await fixture.componentInstance.review();
    expect(verifySkillClaims).not.toHaveBeenCalled();
    expect(task.needsSkillReview).toBe(true);
    await task.updateTaskStatus('fix_and_resubmit');
    expect(update).toHaveBeenCalledOnce();
  });

  it('shows only claims that still need review after resubmission', async () => {
    const signed = {...task.skillClaims[0], id: 22, verified_at: '2026-01-01T12:00:00Z'};
    task.skillClaims.push(signed);
    verifySkillClaims.mockReturnValue(of('2026-02-03T12:00:00Z'));
    await fixture.componentInstance.review();
    expect(open.mock.calls[0][1].data.claims.map((claim: {id: number}) => claim.id)).toEqual([21]);
    expect(verifySkillClaims).toHaveBeenCalledWith(12, 14, [21]);
    expect(task.skillClaims[1]).toEqual(signed);
    expect(task.needsSkillReview).toBe(false);
  });

  it('allows a tutor to award a previously signed claim after batch completion', async () => {
    task.status = 'complete';
    const signed = '2026-01-10T11:00:00Z';
    const reviewed = '2026-01-12T11:00:00Z';
    task.skillClaims[0].verified_at = signed;
    task.skillClaims[0].endorsed_at = null;
    expect(task.needsSkillReview).toBe(true);
    verifySkillClaims.mockReturnValue(of(reviewed));
    await fixture.componentInstance.review();
    expect(verifySkillClaims).toHaveBeenCalledWith(12, 14, [21]);
    expect(task.skillClaims[0].verified_at).toBe(signed);
    expect(task.skillClaims[0].endorsed_at).toBe(reviewed);
    expect(task.needsSkillReview).toBe(false);
    expect(update).not.toHaveBeenCalled();
  });

  it('does not prompt for skills on a portfolio submission without files', async () => {
    task.definition.uploadRequirements = [];
    await task.triggerTransition('assess_in_portfolio');
    expect(open).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledOnce();
  });

  it('opens the upload form again when a signed-off task is still ready for feedback', async () => {
    vi.spyOn(task, 'canSelectSkills', 'get').mockReturnValue(true);
    vi.spyOn(task, 'requiresFileUpload').mockReturnValue(true);
    const show = vi.spyOn(task, 'presentTaskSubmissionModal').mockImplementation(() => {});
    task.skillClaims[0].verified_at = '2026-01-01T12:00:00Z';
    await task.triggerTransition('ready_for_feedback');
    expect(show).toHaveBeenCalledWith('ready_for_feedback');
  });

  it('ignores an outdated skill selection flag when a task has no upload requirements', async () => {
    task.definition.uploadRequirements = [];
    task.definition.allowStudentSkillSelection = true;
    task.status = 'working_on_it';
    expect(task.canSelectSkills).toBe(false);
    await task.triggerTransition('ready_for_feedback');
    expect(open).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledWith(
      {projectId: 12, taskDefId: 14},
      expect.objectContaining({
        body: {trigger: 'ready_for_feedback', grade: task.grade, quality_pts: task.qualityPts},
      }),
    );
  });

  it('refreshes a stale checklist without unlocking marking on a failed sign-off', async () => {
    const reload = vi.spyOn(task, 'getSubmissionDetails').mockReturnValue(of(task));
    verifySkillClaims.mockReturnValue(throwError(() => 'The submission changed.'));
    await fixture.componentInstance.review();
    expect(reload).toHaveBeenCalledOnce();
    expect(alerts.error).toHaveBeenCalledWith('The submission changed.');
    expect(task.needsSkillReview).toBe(true);
    expect(fixture.componentInstance.busy()).toBe(false);
    expect(update).not.toHaveBeenCalled();
  });
});
