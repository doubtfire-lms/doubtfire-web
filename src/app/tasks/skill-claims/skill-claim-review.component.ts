import {ChangeDetectionStrategy, Component, DestroyRef, Input, inject, signal} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatDialog} from '@angular/material/dialog';
import {firstValueFrom} from 'rxjs';
import type {Task} from 'src/app/api/models/task';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {ReviewSkillClaimsDialogComponent} from './skill-claims-dialog.component';

@Component({
  selector: 'f-skill-claim-review',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatButtonModule],
  templateUrl: './skill-claim-review.component.html',
})
export class SkillClaimReviewComponent {
  @Input({required: true}) task!: Task;
  readonly busy = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private readonly competencies = inject(CompetencyService);
  private readonly dialog = inject(MatDialog);
  private readonly alerts = inject(AlertService);

  async review(): Promise<void> {
    const task = this.task;
    if (this.busy() || !task.canReviewSkillClaims || !task.needsSkillReview) {
      return;
    }
    this.busy.set(true);
    try {
      const mappings = await firstValueFrom(
        this.competencies.taskMappings(task.unit.id, task.definition.id),
      );
      if (this.destroyRef.destroyed || this.task !== task || !task.needsSkillReview) {
        return;
      }
      const dialog = this.dialog.open(ReviewSkillClaimsDialogComponent, {
        width: '720px',
        maxWidth: '95vw',
        autoFocus: false,
        data: {
          claims: task.skillClaims.filter((claim) => task.claimNeedsReview(claim)),
          mappings,
          taskName: task.definition.abbreviation + ' · ' + task.definition.name,
        },
      });
      const ids: number[] | undefined = await firstValueFrom(dialog.afterClosed());
      if (!ids?.length || this.destroyRef.destroyed || this.task !== task) {
        return;
      }
      const verifiedAt = await firstValueFrom(
        this.competencies.verifySkillClaims(task.project.id, task.definition.id, ids),
      );
      task.skillClaims = task.skillClaims.map((claim) =>
        ids.includes(claim.id)
          ? {
              ...claim,
              verified_at: claim.verified_at ?? verifiedAt,
              endorsed_at: task.status === 'complete' ? verifiedAt : claim.endorsed_at,
            }
          : claim,
      );
      this.alerts.success('Skills signed off. The task status is unchanged.');
    } catch (error) {
      this.alerts.error(
        typeof error === 'string' ? error : 'Could not review skills. Please try again.',
      );
      task.getSubmissionDetails().subscribe();
    } finally {
      this.busy.set(false);
    }
  }
}
