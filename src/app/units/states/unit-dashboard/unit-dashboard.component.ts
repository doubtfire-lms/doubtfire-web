import {AsyncPipe} from '@angular/common';
import {ChangeDetectionStrategy, Component} from '@angular/core';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {ActivatedRoute} from '@angular/router';
import {map} from 'rxjs';
import {Unit, UnitRole, UserService} from 'src/app/api/models/doubtfire-model';
import {TutorialBannerComponent} from 'src/app/common/tutorial-timetable/tutorial-banner.component';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {ConvenorComponent} from './convenor/convenor.component';
import {DashboardQueue} from './dashboard-queue';
import {TutorComponent} from './tutor/tutor.component';

@Component({
  imports: [
    AsyncPipe,
    MatFormFieldModule,
    MatSelectModule,
    TutorialBannerComponent,
    ConvenorComponent,
    TutorComponent,
  ],
  selector: 'f-unit-dashboard',
  host: {
    class:
      'box-border flex min-h-[calc(100dvh-160px)] items-center justify-center px-4 py-6 sm:px-6 sm:py-8',
  },
  styleUrl: './unit-dashboard.component.css',
  templateUrl: './unit-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class UnitDashboardComponent {
  protected selectedStaff: UnitRole | null = null;
  protected tutorView = false;

  protected selectStaff(staff: UnitRole | null): void {
    this.selectedStaff = staff;
    this.tutorView = false;
  }

  protected hasOverview(role?: string): boolean {
    return role === 'Admin' || role === 'Convenor';
  }

  protected teachesTutorials(unit: Unit, staff?: UnitRole): boolean {
    return (
      !!staff?.user?.id && unit.tutorials.some((tutorial) => tutorial.tutor?.id === staff.user.id)
    );
  }

  public readonly dashboard$ = this.route.parent.data.pipe(
    map(({unit}: {unit?: Unit}) => {
      this.selectStaff(null);
      if (!unit) {
        return null;
      }

      const entity = this.globalStateService.currentViewAndEntitySubject$.value?.entity;
      const role = entity instanceof UnitRole && entity.unit.id === unit.id ? entity : null;
      const staffRole = role && unit.staff.find((staff) => staff.id === role.id);
      const unitRole = this.userService.currentUser?.systemRole === 'Admin' ? 'Admin' : role?.role;

      return {
        unit,
        unitRole,
        staffRole,
        otherStaff: this.hasOverview(unitRole)
          ? unit.staff
              .filter((staff) => staff.id !== role?.id)
              .sort((a, b) => a.user.name.localeCompare(b.user.name))
          : [],
        queues: this.dashboardQueues(unit, role, unitRole),
        showTimesheet: !!staffRole && unitRole === 'Tutor',
      };
    }),
  );

  constructor(
    private route: ActivatedRoute,
    private globalStateService: GlobalStateService,
    private userService: UserService,
  ) {}

  protected dashboardQueues(
    unit: Unit,
    role: UnitRole | null,
    dashboardRole = role?.role,
  ): DashboardQueue[] {
    const queues: DashboardQueue[] = [];

    if (
      this.hasOverview(dashboardRole) ||
      (role?.id && unit.staff.some((s) => s.mentorId === role.id))
    ) {
      queues.push({
        path: 'moderation',
        title: 'Moderation queue',
        role: 'Moderator',
        icon: 'rate_review',
      });
    }

    if (role && unit.staff.find((s) => s.id === role.id)?.canMarkOverflowTasks) {
      queues.push({
        path: 'overflow',
        title: 'Overflow queue',
        role: 'Overflow tutor',
        icon: 'more_time',
      });
    }

    return queues;
  }
}
