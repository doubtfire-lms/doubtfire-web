import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import {Subscription} from 'rxjs';
import {
  DiscussionComment,
  Project,
  ScormComment,
  ScormExtensionComment,
  Task,
  TaskComment,
  TaskCommentService,
  TaskService,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {ExtensionComment} from 'src/app/api/models/task-comment/extension-comment';
import {SubmissionComment} from 'src/app/api/models/task-comment/submission-comment';
import {FeedbackTemplateService} from 'src/app/api/services/feedback-template.service';
import {TaskEventsService} from 'src/app/api/services/task-events.service';
import {CommentsModalService} from 'src/app/common/modals/comments-modal/comments-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {SelectedTaskService} from 'src/app/projects/states/dashboard/selected-task.service';
import {TaskCommentComposerData} from '../task-comment-composer/task-comment-composer.component';
import {TaskAssessmentComment} from './task-assessment-comment/task-assessment-comment.component';

@Component({
  selector: 'task-comments-viewer',
  templateUrl: './task-comments-viewer.component.html',
  styleUrls: ['./task-comments-viewer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TaskCommentsViewerComponent implements OnChanges, OnDestroy {
  // Get the comments body from the HTML template
  @ViewChild('commentsBody') commentsBody: ElementRef;

  lastComment: TaskComment;
  @Input() project: Project;
  loading: boolean = true;
  imagePreviewsReady = false;

  sharedCommentComposerData: TaskCommentComposerData = {
    originalComment: null,
    editingComment: null,
  };

  @Input() comment?: TaskComment;
  @Input() commentsVisible = true;
  @Input() task: Task;
  @Input() refocusOnTaskChange: boolean;

  private taskStatusSub: Subscription;
  private commentAddedSub: Subscription;
  private taskEventsSub?: Subscription;
  private commentsFetchSub?: Subscription;
  private commentsFetchId = 0;
  private pendingCommentsFetch: 'task_change' | 'event' | null = null;
  private readonly onVisibilityChange = (): void => {
    if (this.commentsInView) {
      this.imagePreviewsReady = false;
      this.fetchPendingComments();
      this.scrollDown();
    }
  };

  private get commentsInView(): boolean {
    return this.commentsVisible && !document.hidden;
  }

  constructor(
    private taskCommentService: TaskCommentService,
    private feedbackTemplateService: FeedbackTemplateService,
    private userService: UserService,
    private taskService: TaskService,
    private constants: DoubtfireConstants,
    private commentsModalRef: CommentsModalService,
    private alerts: AlertService,
    private taskEventsService: TaskEventsService,
    private selectedTaskService: SelectedTaskService,
  ) {
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.commentAddedSub = this.taskCommentService.commentAdded$.subscribe((_tc: TaskComment) => {
      this.scrollDown();
    });

    this.taskStatusSub = this.taskService.taskStatusUpdated$.subscribe((task) => {
      if (
        task &&
        task.project &&
        this.project &&
        task.project.id === this.project.id &&
        task.definition.id === this.task?.definition.id
      ) {
        this.refreshCommentsForEvent(task);
      }
    });
  }

  ngOnDestroy(): void {
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.taskStatusSub?.unsubscribe();
    this.commentAddedSub?.unsubscribe();
    this.taskEventsSub?.unsubscribe();
    this.commentsFetchSub?.unsubscribe();
    this.commentsFetchId++;
  }

  public asAssessmentComment(comment: TaskComment): TaskAssessmentComment | null {
    return comment.commentType === 'assessment'
      ? (comment as unknown as TaskAssessmentComment)
      : null;
  }

  public asScormComment(comment: TaskComment): ScormComment | null {
    return comment.commentType === 'scorm' ? (comment as ScormComment) : null;
  }

  public asExtensionComment(comment: TaskComment): ExtensionComment | null {
    return comment.commentType === 'extension' ? (comment as ExtensionComment) : null;
  }

  public asSubmissionComment(comment: TaskComment): SubmissionComment | null {
    return comment.commentType === 'submission' ? (comment as SubmissionComment) : null;
  }

  public asScormExtensionComment(comment: TaskComment): ScormExtensionComment | null {
    return comment.commentType === 'scorm_extension' ? (comment as ScormExtensionComment) : null;
  }

  public asDiscussionComment(comment: TaskComment): DiscussionComment | null {
    return comment.commentType === 'discussion' ? (comment as DiscussionComment) : null;
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.task) {
      this.taskEventsSub?.unsubscribe();
      this.taskEventsSub = undefined;
      this.commentsFetchSub?.unsubscribe();
      this.commentsFetchId++;
      this.pendingCommentsFetch = null;
      this.loading = true;
      this.imagePreviewsReady = false;
      // Must have project for task to be mapped
      if (changes.task.currentValue?.project != null) {
        this.project = changes.task.currentValue.project;
        this.watchTaskEvents(this.task);
        if (this.commentsInView) {
          this.fetchComments(this.task, true, true);
        } else {
          this.pendingCommentsFetch = 'task_change';
        }
      } else {
        this.loading = false;
      }
    }

    if (changes.commentsVisible?.currentValue && !changes.commentsVisible.firstChange) {
      this.imagePreviewsReady = false;
      if (this.commentsInView) {
        this.fetchPendingComments();
        this.scrollDown();
      }
    }
  }

  private fetchPendingComments(): void {
    if (!this.commentsInView || !this.pendingCommentsFetch || !this.task?.project) {
      return;
    }
    const taskChanged = this.pendingCommentsFetch === 'task_change';
    this.pendingCommentsFetch = null;
    this.fetchComments(this.task, taskChanged, taskChanged);
  }

  private refreshCommentsForEvent(task: Task): void {
    if (this.commentsInView) {
      this.pendingCommentsFetch = null;
      this.fetchComments(task, false);
    } else if (this.pendingCommentsFetch !== 'task_change') {
      this.pendingCommentsFetch = 'event';
    }
  }

  private watchTaskEvents(task: Task): void {
    this.taskEventsSub = this.taskEventsService.eventsFor(task).subscribe((event) => {
      if (event === 'comment_created' || event === 'reconnected') {
        this.refreshCommentsForEvent(task);
      }
      if (event === 'submission_processed') {
        task.assumeSubmissionPdfReady();
      } else if (event !== 'comment_created' && this.selectedTaskService.selectedTask !== task) {
        task.getSubmissionDetails().subscribe();
      }
    });
  }

  fetchComments(task: Task, useCache: boolean = true, fetchAfterCache: boolean = false) {
    if (!this.commentsInView) {
      if (task === this.task && this.pendingCommentsFetch !== 'task_change') {
        this.pendingCommentsFetch = useCache && fetchAfterCache ? 'task_change' : 'event';
      }
      return;
    }

    if (!task.comments.length) {
      // If the cache is empty we know the query will attempt to fetch, so we can avoid fetching a second time
      useCache = false;
      fetchAfterCache = false;
    }

    const request$ = !useCache
      ? this.taskCommentService.fetchAll(
          {
            projectId: this.project.id,
            taskDefinitionId: task.definition.id,
          },
          {constructorParams: task},
        )
      : this.taskCommentService.query(
          {
            projectId: this.project.id,
            taskDefinitionId: task.definition.id,
          },
          task,
          {
            cache: task.commentCache,
            constructorParams: task,
          },
        );

    this.commentsFetchSub?.unsubscribe();
    const fetchId = ++this.commentsFetchId;
    this.commentsFetchSub = request$.subscribe((comments) => {
      // Remove task notification
      task.numNewComments = 0;

      for (const comment of comments) {
        const existingComment = task.commentCache.get(comment.id);
        comment.task = task;
        if (!existingComment) {
          // Update the cache with any new comments
          task.commentCache.add(comment);
        } else if (
          existingComment.recipientReadTime !== comment.recipientReadTime ||
          existingComment.text !== comment.text ||
          (comment.commentType === 'submission' &&
            ((existingComment as SubmissionComment).submissionAssessedAt !==
              (comment as SubmissionComment).submissionAssessedAt ||
              (existingComment as SubmissionComment).submissionGranted !==
                (comment as SubmissionComment).submissionGranted))
        ) {
          // Update cached read receipts or edited messages
          task.commentCache.set(comment.id, comment);
        }
      }

      for (const cachedComment of task.comments) {
        if (!comments.find((c) => c.id === cachedComment.id)) {
          // This comment is in cache but not in the latest comments list
          task.commentCache.delete(cachedComment.id);
        }
      }

      const submissionRequests = comments.filter(
        (comment) =>
          comment.commentType === 'submission' &&
          comment.belongsToCurrentTeachingTask &&
          comment.author.id === task.project.student.id,
      ) as SubmissionComment[];

      if (submissionRequests.some((request) => request.assessed && request.submissionGranted)) {
        task.submissionAccessGranted = true;
      }

      if (submissionRequests.length > 0) {
        task.submissionAccessRequestError = !task.submissionsNotOpen
          ? 'Submissions are already open for this task.'
          : submissionRequests.some((request) => !request.assessed)
            ? 'A submission access request is already awaiting assessment.'
            : null;
      }

      task.refreshCommentData();

      const lastReadComment: TaskComment = task.comments
        .slice()
        .reverse()
        .find(
          (comment: TaskComment) => comment.recipientReadTime != null && !comment.recipientIsMe,
        );

      setTimeout(() => {
        if (fetchId !== this.commentsFetchId) {
          return;
        }
        this.loading = false;
        this.scrollDown();
        if (useCache && fetchAfterCache && task === this.task) {
          this.refreshCommentsForEvent(task);
        }
      }, 100);

      if (lastReadComment) {
        for (const comment of task.comments) {
          comment.lastRead = false;
        }
        lastReadComment.lastRead = true;
      }
    });

    if (this.project.unit.currentUserIsStaff) {
      [
        {contextType: 'units', contextId: task.unit.id},
        {contextType: 'task_definitions', contextId: task.definition.id},
      ].forEach((context) => {
        this.feedbackTemplateService.query(context, {}).subscribe({
          error: () => this.alerts.error('Error loading feedback templates.'),
        });
      });
    }
  }

  scrollDown() {
    const task = this.task;
    setTimeout(() => {
      if (task !== this.task) {
        return;
      }
      const element = this.commentsBody?.nativeElement;
      if (!element) {
        return;
      }
      element.scrollTop = element.scrollHeight;
      this.imagePreviewsReady = true;
    }, 50);
  }

  shouldShowReadReceipt() {
    return this.task.comments.slice(-1)[0]?.authorIsMe;
  }

  get overseerEnabled(): boolean {
    return this.constants.IsOverseerEnabled.value;
  }

  get scormEnabled(): boolean {
    return this.task.scormEnabled;
  }

  uploadFiles(event) {
    [...event].forEach((file) => {
      if (
        [
          'audio/mpeg',
          'audio/vorbis',
          'audio/mp4',
          'audio/ogg',
          'audio/wav',
          'audio/x-wav',
          'audio/webm',
          'image/png',
          'image/pdf',
          'application/pdf',
          'image/gif',
          'image/jpg',
          'image/jpeg',
        ].includes(file.type) ||
        file.type.startsWith('audio/') ||
        file.type.startsWith('image/')
      ) {
        this.postAttachmentComment(file);
      } else {
        this.alerts.error('I cannot upload that file - only images, audio, and PDFs.', 4000);
      }
    });
    // TODO: Check whether task comments need to be remapped.
    // this.task.comments = this.ts.mapComments(this.task.comments);
  }

  // # Upload image files as comments to a given task
  postAttachmentComment(file) {
    this.taskCommentService.addComment(this.task, file, 'file', null).subscribe({
      error: (error) => {
        this.alerts.error(error || error?.message, 2000);
      },
    });
  }

  scrollToComment(commentID) {
    document.querySelector(`#comment-${commentID}`).scrollIntoView();
  }

  openCommentsModal(comment: TaskComment) {
    const resourceUrl = comment.attachmentUrl;
    this.commentsModalRef.show(resourceUrl, comment);
  }

  shouldShowAuthorIcon(commentType: string) {
    return !(
      commentType === 'extension' ||
      commentType === 'submission' ||
      commentType === 'status' ||
      commentType == 'assessment' ||
      commentType === 'scorm' ||
      commentType === 'scorm_extension' ||
      commentType === 'discussed_in_class' ||
      commentType === 'checked_in' ||
      commentType === 'discuss_timeout_warning' ||
      commentType === 'discuss_timeout_expired'
    );
  }

  commentClasses(comment: TaskComment): object {
    return {
      [`${comment.commentType}-bubble`]: true,
      'first-in-series': comment.shouldShowTimestamp || comment.firstInSeries,
      'last-in-series': comment.shouldShowAvatar,
    };
  }
}
