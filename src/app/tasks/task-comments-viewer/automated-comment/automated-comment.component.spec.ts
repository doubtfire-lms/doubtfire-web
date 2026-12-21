import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {Task, TaskComment} from 'src/app/api/models/doubtfire-model';
import {TaskAssessmentModalService} from 'src/app/common/modals/task-assessment-modal/task-assessment-modal.service';
import {LocalizedDatePipe} from 'src/app/common/pipes/localized-date.pipe';
import {MarkedPipe} from 'src/app/common/pipes/marked.pipe';
import {AutomatedCommentComponent} from './automated-comment.component';

describe('AutomatedCommentComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatButtonModule, MatIconModule, MatTooltipModule],
      providers: [{provide: TaskAssessmentModalService, useValue: {show: vi.fn()}}],
      declarations: [AutomatedCommentComponent, LocalizedDatePipe, MarkedPipe],
    }).compileComponents();
  });

  it.each([
    ['text', 'overseer_failed', 'Overseer tests failed'],
    ['text', 'pdf_generation_failed', 'PDF generation failed'],
    ['text', 'submission_timeout', 'Submission timed out'],
    ['text', 'overseer_timeout', 'Overseer timed out'],
    ['text', 'unknown', 'Task update'],
    ['discuss_timeout_warning', null, 'Discussion deadline approaching'],
    ['discuss_timeout_expired', 'discuss_expired', 'Discussion deadline passed'],
  ])('renders %s with source %s as %s', (commentType, source, title) => {
    const comment = Object.assign(new TaskComment(new Task()), {
      commentType,
      source,
      author: {isSystem: true},
      text: 'Review **your submission**.',
      createdAt: new Date('2026-03-10T10:00:00Z'),
    });
    const fixture = TestBed.createComponent(AutomatedCommentComponent);
    fixture.componentRef.setInput('comment', comment);
    fixture.detectChanges();

    expect(comment.isAutomatedMessage).toBe(true);
    const note = fixture.nativeElement.querySelector('[role="note"]');
    expect(note.textContent).toContain(title);
    expect(note.querySelector('strong').textContent).toBe('your submission');
    expect(note.querySelector('time')).toBeNull();
    expect(note.querySelector('button')).toBeNull();
  });

  it('shows the pass count and opens the linked assessment, including when no steps passed', () => {
    const task = new Task();
    const comment = Object.assign(new TaskComment(task), {
      source: 'overseer_failed',
      text: 'Please review your work.',
      createdAt: new Date(),
    });
    const report = Object.assign(new TaskComment(task), {
      overseerAssessmentId: 42,
      overseerPassedSteps: 0,
      overseerTotalSteps: 5,
    });
    const fixture = TestBed.createComponent(AutomatedCommentComponent);
    fixture.componentRef.setInput('comment', comment);
    fixture.componentRef.setInput('report', report);
    fixture.detectChanges();

    const note = fixture.nativeElement.querySelector('[role="note"]');
    expect(note.textContent).toContain('0 of 5 steps passed');
    const button = note.querySelector('button');
    expect(button.textContent).toContain('View report');
    button.click();
    expect(TestBed.inject(TaskAssessmentModalService).show).toHaveBeenCalledWith(task, 42);
  });
});
