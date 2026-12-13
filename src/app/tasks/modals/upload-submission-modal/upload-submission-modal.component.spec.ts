import {describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialog, MatDialogRef} from '@angular/material/dialog';
import {TaskStatus} from 'src/app/api/models/task-status';
import {ProjectService} from 'src/app/api/services/project.service';
import {TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskService} from 'src/app/api/services/task.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {EmojiService} from 'src/app/common/services/emoji.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {PrivacyPolicy} from 'src/app/config/privacy-policy/privacy-policy';
import {UploadSubmissionModalComponent} from './upload-submission-modal.component';

describe('UploadSubmissionModalComponent skill claims', () => {
  const claims = [{skill_level_id: 5, justification: 'I measured the kite string.'}];

  function createModal() {
    const task = {
      status: 'complete',
      definition: {uploadRequirements: [], assessInPortfolioOnly: false},
      submissionUrl: () => '/submission',
      isGroupTask: () => false,
      canSelectSkills: true,
    };
    TestBed.configureTestingModule({
      providers: [
        UploadSubmissionModalComponent,
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            task,
            reuploadEvidence: true,
            isTestSubmission: false,
            originalTaskStatus: task.status,
          },
        },
        {
          provide: TaskService,
          useValue: {
            submittableStatuses: TaskStatus.SUBMITTABLE_STATUSES,
            statusLabels: TaskStatus.STATUS_LABELS,
          },
        },
        ...[
          MatDialog,
          MatDialogRef,
          TaskEventsService,
          ProjectService,
          AlertService,
          EmojiService,
          DoubtfireConstants,
          PrivacyPolicy,
        ].map((provide) => ({provide, useValue: {}})),
      ],
    });
    const modal = TestBed.inject(UploadSubmissionModalComponent);
    modal.ngOnInit();
    return modal;
  }

  it('keeps file replacement separate from a Ready for Feedback request', () => {
    const modal = createModal();
    expect(modal.showSkillEditor).toBe(false);
    modal.onBeforeUpload();
    expect(modal.payload).toEqual({trigger: 'reupload_evidence'});

    modal.onSubmissionTypeChange('ready_for_feedback');
    expect(modal.showSkillEditor).toBe(true);
    Object.assign(modal, {skillEditor: {valid: true, claims}});
    modal.onBeforeUpload();
    expect(modal.payload).toEqual({trigger: 'ready_for_feedback', skill_claims: claims});

    // Switching away must also discard any stale editor payload.
    for (const type of ['need_help', 'assess_in_portfolio', 'reupload_evidence'] as const) {
      modal.onSubmissionTypeChange(type);
      expect(modal.showSkillEditor).toBe(false);
      modal.onBeforeUpload();
      expect(modal.payload).toEqual({trigger: type});
    }
    expect(modal.task.status).toBe('complete');
  });
});
