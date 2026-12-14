import {ChangeDetectionStrategy, Component, Input} from '@angular/core';
import {
  ScormComment,
  Task,
  TestAttemptService,
  User,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';

@Component({
  selector: 'f-scorm-comment',
  templateUrl: './scorm-comment.component.html',
  styleUrls: ['./scorm-comment.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ScormCommentComponent {
  @Input() task: Task;
  @Input() comment: ScormComment;

  user: User;

  constructor(
    private userService: UserService,
    private testAttemptService: TestAttemptService,
    private confirmationModal: ConfirmationModalService,
  ) {
    this.user = this.userService.currentUser;
  }

  get canManageAttempt(): boolean {
    if (this.task.scormReadOnly) {
      return false;
    }
    const role = this.task.unit.staff.find((staff) => staff.user?.id === this.user.id);
    return (
      (role?.role === 'Tutor' || role?.role === 'Convenor') &&
      (!role.observerOnly || this.user.systemRole === 'Admin')
    );
  }

  reviewScormTest() {
    this.comment.testAttempt.review();
  }

  passScormAttempt() {
    const {task, comment} = this;
    this.confirmationModal.show(
      'Pass Test Attempt',
      'Are you sure you want to pass this test attempt? This action will override the success status of this test attempt to a pass.',
      () => {
        this.testAttemptService.overrideSuccessStatus(task, comment.testAttempt.id, true);
      },
    );
  }

  deleteScormAttempt() {
    const {task, comment} = this;
    this.confirmationModal.show(
      'Delete Test Attempt',
      'Are you sure you want to delete this test attempt? This action is final and will delete information associated with this test attempt.',
      () => {
        this.testAttemptService.deleteAttempt(task, comment);
      },
    );
  }
}
