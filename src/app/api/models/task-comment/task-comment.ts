import {Entity} from 'ngx-entity-service';
import {Project, Task, TaskCommentService, User} from 'src/app/api/models/doubtfire-model';
import {AppInjector} from 'src/app/app-injector';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {UserService} from '../../services/user.service';

export class TaskComment extends Entity {
  private static readonly EDIT_WINDOW_MS = 10 * 60 * 1000;
  private static readonly LEGACY_AUTOMATED_PREFIX =
    /^\s*\*\*automated (?:message:\*\*|comment\*\*:)\s*/i;

  // Linked objects
  task: Task;
  originalComment: TaskComment = null;

  // Data returned from the comment service
  public id: number;
  text: string;
  abbreviation: string;
  author: User;
  recipient: User;
  createdAt: Date;
  recipientReadTime: string;
  commentType: string = 'text';
  source?: string | null;
  isNew: boolean;
  replyToId: number;
  teachingTaskId?: number;
  overseerAssessmentId?: number;
  overseerPassedSteps?: number;
  overseerTotalSteps?: number;
  overseerStatus?: string;

  // Data calculated from the above
  initials: string;

  // Data used by the UI for rendering
  shouldShowTimestamp: boolean = false;
  shouldShowAvatar: boolean = false;
  firstInSeries: boolean = false;
  lastRead: boolean = false;
  hover?: boolean;

  /**
   * Create a new TaskComment
   *
   * @param initialData the Json data from the server
   * @param task        the Task that contains the comment
   */
  constructor(task: Task) {
    super(); // delay update from json
    this.task = task;
  }

  public get belongsToCurrentTeachingTask(): boolean {
    return this.teachingTaskId == null || this.teachingTaskId === this.task?.id;
  }

  public get authorIsMe(): boolean {
    const userService: UserService = AppInjector.get(UserService);
    return this.author.id === userService.currentUser.id;
  }

  public get recipientIsMe(): boolean {
    const userService: UserService = AppInjector.get(UserService);
    return this.recipient.id === userService.currentUser.id;
  }

  public get isBubbleComment(): boolean {
    return ['text', 'discussion', 'audio', 'image', 'pdf'].includes(this.commentType);
  }

  public get isStaffAuthored(): boolean {
    return (
      this.task?.unit?.staff?.some((unitRole) => unitRole.user.id === this.author?.id) ?? false
    );
  }

  public get isAutomated(): boolean {
    if (this.author?.isSystem) {
      return true;
    }

    if (this.source != null) {
      return false;
    }

    // Older comments can be attributed to a tutor even when generated automatically.
    return !this.isBubbleComment || TaskComment.LEGACY_AUTOMATED_PREFIX.test(this.text ?? '');
  }

  public get isAutomatedMessage(): boolean {
    return (
      (this.commentType === 'text' && this.isAutomated) ||
      this.commentType === 'discuss_timeout_warning' ||
      this.commentType === 'discuss_timeout_expired'
    );
  }

  public get overseerReport(): TaskComment | null {
    const report = this.originalComment;
    return this.source === 'overseer_failed' &&
      this.author?.isSystem &&
      this.commentType === 'text' &&
      report?.commentType === 'assessment' &&
      report.overseerStatus === 'failed' &&
      report.overseerAssessmentId
      ? report
      : null;
  }

  public get automatedMessageText(): string {
    return this.source == null
      ? this.text?.replace(TaskComment.LEGACY_AUTOMATED_PREFIX, '')
      : this.text;
  }

  public get isManualFeedback(): boolean {
    return this.isBubbleComment && this.isStaffAuthored && !this.isAutomated;
  }

  public get project(): Project {
    return this.task.project;
  }

  public get currentUserCanEdit() {
    return (
      this.authorIsMe &&
      this.commentType === 'text' &&
      this.createdAt instanceof Date &&
      new Date().getTime() - this.createdAt.getTime() <= TaskComment.EDIT_WINDOW_MS
    );
  }

  public get currentUserCanDelete() {
    if (this.author?.isSystem) {
      return false;
    }

    if (this.authorIsMe) {
      return true;
    }

    const unit = this.project?.unit;
    if (this.task.moduleTaskId && unit?.myRole === 'Tutor') {
      return this.author.id === this.project.student?.id;
    }

    return unit?.currentUserIsStaff;
  }

  public delete() {
    const tcs: TaskCommentService = AppInjector.get(TaskCommentService);
    tcs
      .delete(
        {projectId: this.project.id, taskDefinitionId: this.task.definition.id, id: this.id},
        {cache: this.task.commentCache},
      )
      .subscribe({
        next: (_response: object) => {
          // this.task.comments = this.task.comments.filter((e: TaskComment) => e.id !== this.id);
          this.task.refreshCommentData();
        },
        error: (error: Error) => {
          const message = error.message || 'Unknown error';
          AppInjector.get(AlertService).error(message, 2000);
        },
      });
  }

  public get attachmentUrl(): string {
    return `${AppInjector.get(DoubtfireConstants).API_URL}/projects/${this.project.id}/task_def_id/${this.task.definition.id}/comments/${this.id}?as_attachment=false`;
  }
}
