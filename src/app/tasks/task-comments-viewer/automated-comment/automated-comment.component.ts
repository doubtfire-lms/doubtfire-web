import {ChangeDetectionStrategy, Component, Input, inject} from '@angular/core';
import {TaskComment} from 'src/app/api/models/doubtfire-model';
import {TaskAssessmentModalService} from 'src/app/common/modals/task-assessment-modal/task-assessment-modal.service';

const warning = 'border-orange-400 bg-orange-500/15 text-orange-800';
const error = 'border-red-400 bg-red-100/70 text-red-800';
const fallback = {
  title: 'Task update',
  icon: 'info_outline',
  classes: 'border-blue-400 bg-blue-50 text-blue-800',
};

const notices: Record<string, typeof fallback> = {
  overseer_failed: {
    title: 'Overseer tests failed',
    icon: 'science',
    classes: 'border-amber-400 bg-amber-50 text-amber-800',
  },
  overseer_timeout: {title: 'Overseer timed out', icon: 'timer_off', classes: error},
  pdf_generation_failed: {title: 'PDF generation failed', icon: 'error_outline', classes: error},
  submission_timeout: {title: 'Submission timed out', icon: 'timer_off', classes: error},
  discuss_timeout_warning: {
    title: 'Discussion deadline approaching',
    icon: 'schedule',
    classes: warning,
  },
  discuss_timeout_expired: {title: 'Discussion deadline passed', icon: 'schedule', classes: error},
};

@Component({
  selector: 'f-automated-comment',
  templateUrl: './automated-comment.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AutomatedCommentComponent {
  @Input({required: true}) comment: TaskComment;
  @Input() report: TaskComment | null = null;

  protected readonly assessmentModal = inject(TaskAssessmentModalService);

  get notice() {
    const {commentType, source} = this.comment;
    // Discussion reminders already had distinct types before source tracking.
    const key = commentType === 'text' ? source : commentType;
    return notices[key] ?? fallback;
  }
}
