import {beforeEach, describe, expect, it, vi} from 'vitest';
import {NO_ERRORS_SCHEMA} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {Task, TestAttempt, UserService} from 'src/app/api/models/doubtfire-model';
import {ScormExtensionModalService} from 'src/app/common/modals/scorm-extension-modal/scorm-extension-modal.service';
import {TaskScormCardComponent} from './task-scorm-card.component';

describe('TaskScormCardComponent', () => {
  const student = {id: 1, isStaff: false};

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskScormCardComponent],
      providers: [
        {provide: UserService, useValue: {currentUser: student}},
        {provide: ScormExtensionModalService, useValue: {}},
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  it.each([0, 1])('keeps review available with %i attempts left in a closed unit', (left) => {
    const fixture = TestBed.createComponent(TaskScormCardComponent);
    const task = Object.assign(new Task(), {
      project: {student, unit: {learningModule: false}},
      definition: {
        moduleTaskDefinitionId: 12,
        scormEnabled: true,
        hasScormData: true,
        scormAllowReview: true,
        scormAttemptLimit: 2,
      },
      historicalModuleTask: true,
    });
    const attempt = new TestAttempt(task);
    const review = vi.spyOn(attempt, 'review').mockReturnValue(undefined);
    vi.spyOn(task, 'latestCompletedTestAttempt', 'get').mockReturnValue(attempt);
    fixture.componentInstance.task = task;
    fixture.componentInstance.isPassed = false;
    fixture.componentInstance.attemptsLeft = left;
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const buttons = () =>
      Array.from(host.querySelectorAll<HTMLButtonElement>('button:not([hidden])'));
    expect(buttons()).toHaveLength(1);
    expect(buttons()[0].textContent).toContain('Review last attempt');
    buttons()[0].click();
    expect(review).toHaveBeenCalledOnce();

    task.historicalModuleTask = false;
    fixture.detectChanges();
    expect(buttons()).toHaveLength(2);
    expect(
      buttons().some((button) =>
        button.textContent.includes(left ? 'Attempt test' : 'Request extra attempt'),
      ),
    ).toBe(true);
  });
});
