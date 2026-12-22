import {ChangeDetectionStrategy, Component, Input, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {Observable, Subscription, first, of} from 'rxjs';
import {Unit, UnitRole, UnitService, User, UserService} from 'src/app/api/models/doubtfire-model';
import {AlertService} from 'src/app/common/services/alert.service';
import {TabManagementBase} from 'src/app/common/tabs/tab-management';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {GlobalStateService, ViewType} from 'src/app/projects/states/index/global-state.service';

type UnitAdminTabKey =
  | 'details'
  | 'program'
  | 'learning-outcomes'
  | 'staff'
  | 'tutorials'
  | 'students'
  | 'tasks'
  | 'content'
  | 'groups'
  | 'lms'
  | 'communication';

interface UnitAdminTab {
  label: string;
  routeSegment: UnitAdminTabKey;
}

@Component({
  selector: 'f-unit-admin-state',
  templateUrl: './unit-admin-state.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UnitAdminStateComponent
  extends TabManagementBase<UnitAdminTab>
  implements OnInit, OnDestroy
{
  @Input() public unit$: Observable<Unit>;

  public readonly tabs: UnitAdminTab[] = [
    {label: 'Unit Details', routeSegment: 'details'},
    {label: 'Program', routeSegment: 'program'},
    {label: 'Content', routeSegment: 'content'},
    {label: 'Learning Outcomes', routeSegment: 'learning-outcomes'},
    {label: 'Staff', routeSegment: 'staff'},
    {label: 'Tutorials', routeSegment: 'tutorials'},
    {label: 'Students', routeSegment: 'students'},
    {label: 'Tasks', routeSegment: 'tasks'},
    {label: 'Groups', routeSegment: 'groups'},
    {label: 'LMS', routeSegment: 'lms'},
    {label: 'Communications', routeSegment: 'communication'},
  ];

  public unit: Unit | null = null;
  public staff: User[] = [];
  public assessingUnitRole: UnitRole | null = null;
  public currentTab: UnitAdminTab = this.tabs[0];
  public loadingUnit = true;
  public ltiEnabled = false;

  protected readonly routeSegment = 'admin';

  private subscriptions: Subscription[] = [];

  constructor(
    route: ActivatedRoute,
    router: Router,
    private userService: UserService,
    private unitService: UnitService,
    private alerts: AlertService,
    private globalStateService: GlobalStateService,
    private constants: DoubtfireConstants,
  ) {
    super(route, router);
  }

  public ngOnInit(): void {
    this.subscriptions.push(
      this.constants.IsLtiEnabled.subscribe((enabled) => {
        this.ltiEnabled = enabled;
        this.updateCurrentTabFromState(this.route.snapshot.paramMap.get('tab'));
      }),
    );
    this.updateCurrentTabFromState(this.route.snapshot.paramMap.get('tab'));

    this.unit$ = this.unit$ ?? of(this.route.parent.snapshot.data.unit);
    if (this.unit$) {
      this.subscriptions.push(
        this.unit$.pipe(first()).subscribe((unit) => {
          if (!unit) {
            return;
          }

          this.assessingUnitRole = this.findUnitRole(unit.id);
          this.loadTutors();
          this.loadUnit(unit.id);
        }),
      );
    }

    this.subscriptions.push(
      this.route.paramMap.subscribe((params) => this.updateCurrentTabFromState(params.get('tab'))),
    );
  }

  public ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  public override get visibleTabs(): UnitAdminTab[] {
    if (this.unit?.learningModule) {
      return this.tabs.filter((tab) =>
        ['details', 'tasks', 'content', 'staff'].includes(tab.routeSegment),
      );
    }

    return this.tabs.filter((tab) => {
      if (tab.routeSegment === 'program') {
        return this.canManageUnit;
      }
      return tab.routeSegment !== 'lms' || this.canViewLms;
    });
  }

  public get canViewLms(): boolean {
    return this.ltiEnabled && this.canManageUnit;
  }

  private get canManageUnit(): boolean {
    if (!this.unit) {
      return false;
    }
    const user = this.userService.currentUser;
    return (
      user.role === 'Admin' ||
      this.unit.staff.some(
        (role) => role.user?.id === user.id && role.role === 'Convenor' && !role.observerOnly,
      )
    );
  }

  private findUnitRole(unitId: number): UnitRole | null {
    const currentView = this.globalStateService.currentViewAndEntitySubject$.value;

    if (currentView?.viewType === ViewType.UNIT) {
      const currentUnitRole = currentView.entity as UnitRole;
      if (currentUnitRole?.unit?.id === unitId) {
        return currentUnitRole;
      }
    }

    let unitRole = this.globalStateService.loadedUnitRoles.currentValues.find(
      (role) => role.unit.id === unitId,
    );

    if (
      !unitRole &&
      (this.userService.currentUser.role === 'Admin' ||
        this.userService.currentUser.role === 'Auditor' ||
        this.userService.currentUser.observeAllUnits)
    ) {
      const role =
        this.userService.currentUser.role === 'Admin'
          ? 'Admin'
          : this.userService.currentUser.observeAllUnits
            ? 'Convenor'
            : 'Auditor';
      unitRole = this.userService.adminOrAuditorRoleFor(role, unitId, this.userService.currentUser);
    }

    return unitRole ?? null;
  }

  private loadTutors(): void {
    this.subscriptions.push(
      this.userService.getTutors().subscribe((tutors) => {
        this.staff = tutors;
      }),
    );
  }

  private loadUnit(unitId: number): void {
    this.loadingUnit = true;
    this.subscriptions.push(
      this.unitService.loadDetails(unitId).subscribe({
        next: (unit) => {
          this.unit = unit;
          this.updateCurrentTabFromState(this.route.snapshot.paramMap.get('tab'));

          if (this.assessingUnitRole) {
            this.assessingUnitRole.unit = unit;
          }
          this.globalStateService.setView(
            ViewType.UNIT,
            this.assessingUnitRole ? this.assessingUnitRole : unit,
          );
          this.loadingUnit = false;
        },
        error: (error) => {
          this.loadingUnit = false;
          this.alerts.error('Error loading unit: ' + error, 8000);
        },
      }),
    );
  }
}
