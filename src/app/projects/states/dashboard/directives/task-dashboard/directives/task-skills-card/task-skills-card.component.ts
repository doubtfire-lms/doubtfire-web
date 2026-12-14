import {Component, computed, input} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatIconModule} from '@angular/material/icon';
import {RouterLink} from '@angular/router';
import type {SkillOpportunity} from 'src/app/api/models/skills';
import type {SubmittedSkillClaim} from 'src/app/api/models/task';
import {SkillStamp, taskSkillStamps} from 'src/app/common/skill-overview/skill-overview';
import {SkillStampComponent} from 'src/app/common/skill-overview/skill-stamp.component';

const labels = {
  mapped: 'Available',
  submitted: 'Submitted',
  verified: 'Signed off',
  endorsed: 'Awarded',
};

function taskSkillEntry(
  stamp: SkillStamp,
  claim: SubmittedSkillClaim | undefined,
  complete: boolean,
) {
  // Batch completion can leave even a previously signed claim without an award.
  const needsReview = complete && !!claim && stamp.state === 'submitted';
  const signedOff = claim?.verified_at && !needsReview && stamp.state === 'submitted';
  const state: SkillStamp['state'] = signedOff ? 'verified' : stamp.state;
  const label = needsReview ? 'Needs review' : labels[state];
  const earlierMapping = !claim && stamp.earlierMapping;
  return {
    stamp: {
      level: stamp.level,
      state,
      earlierMapping,
      detail: signedOff
        ? 'Your tutor signed off this claim. The task is still in progress.'
        : label,
    },
    source: claim ? 'Your claim' : earlierMapping ? 'Previous task level' : 'Task level',
    label,
    needsReview,
    justification: claim?.justification,
  };
}

@Component({
  selector: 'f-task-skills-card',
  imports: [MatButtonModule, MatCardModule, MatIconModule, RouterLink, SkillStampComponent],
  templateUrl: './task-skills-card.component.html',
  host: {class: 'contents'},
})
export class TaskSkillsCardComponent {
  readonly progress = input.required<SkillOpportunity>();
  readonly claims = input.required<SubmittedSkillClaim[]>();
  readonly projectId = input.required<number | null>();

  readonly entries = computed(() => {
    const progress = this.progress();
    const claims = new Map(this.claims().map((claim) => [claim.skill_level_id, claim]));
    return Array.from(taskSkillStamps(progress).values()).flatMap((stamps) =>
      stamps
        .sort((a, b) => a.level.rank - b.level.rank)
        .map((stamp) =>
          taskSkillEntry(stamp, claims.get(stamp.level.id), progress.status === 'complete'),
        ),
    );
  });

  readonly needsReview = computed(() => this.entries().some((entry) => entry.needsReview));
}
