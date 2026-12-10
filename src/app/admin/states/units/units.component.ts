import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Input,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatPaginator} from '@angular/material/paginator';
import {MatSort, Sort} from '@angular/material/sort';
import {MatTable, MatTableDataSource} from '@angular/material/table';
import {ActivatedRoute} from '@angular/router';
import {Project} from 'src/app/api/models/project';
import {Unit} from 'src/app/api/models/unit';
import {UnitRole} from 'src/app/api/models/unit-role';
import {User} from 'src/app/api/models/user/user';
import {ProjectService} from 'src/app/api/services/project.service';
import {UnitRoleService} from 'src/app/api/services/unit-role.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {UserService} from 'src/app/api/services/user.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {GlobalStateService} from 'src/app/projects/states/index/global-state.service';
import {CreateNewUnitModal} from '../../modals/create-new-unit-modal/create-new-unit-modal.component';

interface IUnitOrProject {
  id: number;
  unit_code: string;
  code: string;
  name: string;
  description?: string;
  unit_role?: string;
  teaching_period: string;
  start_date: Date;
  end_date: Date;
  active: boolean;
  user?: User;
  unit?: Unit;
  student?: User;
  matchesTutorialEnrolments?: (filter: string) => boolean;
  matchesGroup?: (filter: string) => boolean;
  matches: (filter: string) => boolean;
}

@Component({
  selector: 'f-units',
  templateUrl: './units.component.html',
  styleUrls: ['./units.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FUnitsComponent implements OnInit, AfterViewInit {
  @ViewChild(MatTable, {static: false}) table: MatTable<Unit>;
  @ViewChild(MatSort, {static: false}) sort: MatSort;
  @ViewChild(MatPaginator, {static: false}) paginator: MatPaginator;

  @Input({required: true}) mode: 'admin' | 'modules' | 'tutor' | 'student' | 'observer';

  private readonly destroyRef = inject(DestroyRef);
  private readonly userService = inject(UserService);

  displayedColumns: string[] = [
    'unit_code',
    'name',
    'unit_role',
    'teaching_period',
    'start_date',
    'end_date',
    'active',
  ];

  // the datasource of the table
  dataSource: MatTableDataSource<IUnitOrProject> = new MatTableDataSource([]);

  title: string;

  shouldShowUnitRoleColumn(): boolean {
    return this.mode !== 'student';
  }

  constructor(
    private createUnitDialog: CreateNewUnitModal,
    private globalStateService: GlobalStateService,
    private projectService: ProjectService,
    private unitRoleService: UnitRoleService,
    private unitService: UnitService,
    private route: ActivatedRoute,
    private alerts: AlertService,
  ) {}

  units: IUnitOrProject[] = [];

  ngOnInit(): void {
    this.mode = this.mode ?? this.route.snapshot.data.mode;
    if (this.mode === 'tutor') {
      this.title = 'View all units you teach';

      this.globalStateService.onLoad(() => {
        this.globalStateService.loadedUnitRoles.values.subscribe({
          next: (unitRoles) => {
            this.dataSource.data = this.mapUnitOrProjectsToColumns(unitRoles);
          },
        });
        this.unitRoleService.query(undefined, {params: {active_only: false}}).subscribe({
          error: () => this.alerts.error('Unable to load previous units.', 6000),
        });
      });
    }
    if (this.mode === 'admin' || this.mode === 'observer' || this.mode === 'modules') {
      if (this.mode === 'modules') {
        this.title = 'Manage Modules';
        this.displayedColumns = ['name', 'description', 'unit_role'];
      } else {
        this.title = this.mode === 'observer' ? 'Units you observe' : 'Administer units';
      }

      this.globalStateService.loadedUnits.values
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((units) => (this.dataSource.data = this.mapUnitOrProjectsToColumns(units)));
      this.unitService
        .query(undefined, {params: {include_in_active: true}})
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          error: () =>
            this.alerts.error(
              this.mode === 'modules' ? 'Unable to load modules.' : 'Unable to load units.',
              6000,
            ),
        });
    } else if (this.mode === 'student') {
      this.title = 'View all your units';

      this.globalStateService.onLoad(() => {
        this.projectService.fetchAll(undefined, {params: {include_inactive: true}}).subscribe({
          next: (projects) => {
            this.dataSource.data = this.mapUnitOrProjectsToColumns(projects);
          },
          error: () => this.alerts.error('Unable to load previous units.', 6000),
        });
      });
    }
  }

  mapUnitSourceToColumn(unitOrProject: Unit | Project | UnitRole): IUnitOrProject {
    if (unitOrProject instanceof Unit) {
      return {
        id: unitOrProject.id,
        unit_code: unitOrProject.code,
        code: unitOrProject.code,
        name: unitOrProject.name,
        description: unitOrProject.description,
        unit_role: unitOrProject.myRole,
        teaching_period: unitOrProject.teachingPeriod?.name || 'Custom',
        start_date: unitOrProject.startDate,
        end_date: unitOrProject.endDate,
        active: unitOrProject.active,
        matches: unitOrProject.matches,
      };
    } else if (unitOrProject instanceof Project) {
      return {
        id: unitOrProject.id,
        unit_code: unitOrProject.unit.code,
        code: unitOrProject.unit.code,
        name: unitOrProject.unit.name,
        teaching_period: unitOrProject.unit.teachingPeriod?.name,
        start_date: unitOrProject.unit.startDate,
        end_date: unitOrProject.unit.endDate,
        active: unitOrProject.unit.active,
        student: unitOrProject.student,
        matchesTutorialEnrolments: unitOrProject.matchesTutorialEnrolments,
        matchesGroup: unitOrProject.matchesGroup,
        matches: (filter: string) => {
          return (
            unitOrProject.unit.matches(filter) ||
            unitOrProject.student.matches(filter) ||
            unitOrProject.matchesTutorialEnrolments(filter) ||
            unitOrProject.matchesGroup(filter)
          );
        },
      };
    } else if (unitOrProject instanceof UnitRole) {
      return {
        id: unitOrProject.unit.id,
        unit_code: unitOrProject.unit.code,
        code: unitOrProject.unit.code,
        name: unitOrProject.unit.name,
        unit_role: unitOrProject.role,
        teaching_period: unitOrProject.unit.teachingPeriod?.name,
        start_date: unitOrProject.unit.startDate,
        end_date: unitOrProject.unit.endDate,
        active: unitOrProject.unit.active,
        user: unitOrProject.user,
        unit: unitOrProject.unit,
        matches: unitOrProject.matches,
      };
    }
  }

  mapUnitOrProjectsToColumns(unitOrProjects: readonly (Unit | Project | UnitRole)[]) {
    return unitOrProjects
      .filter((source) => {
        const unit = source instanceof Unit ? source : source.unit;
        if (!unit) {
          return false;
        }
        if (this.mode === 'modules') {
          return (
            unit.learningModule &&
            (this.userService.currentUser.role === 'Admin' || unit.myRole === 'Convenor')
          );
        }
        if (unit.learningModule) {
          return false;
        }
        if (this.mode === 'observer') {
          const assignedRole = this.globalStateService.loadedUnitRoles.currentValues.find(
            (role) => role.unit.id === unit.id,
          );
          return source instanceof Unit && (!assignedRole || assignedRole.observerOnly);
        }
        return true;
      })
      .map((source) => this.mapUnitSourceToColumn(source));
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.dataSource.filterPredicate = (data, filter: string) =>
      data.matches(filter) ||
      (this.mode === 'modules' && !!data.description?.toLowerCase().includes(filter));
  }

  createUnit() {
    this.createUnitDialog.show(this.mode === 'modules' ? 'module' : 'unit');
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  private sortCompare(aValue: number | string, bValue: number | string, isAsc: boolean) {
    if (aValue === bValue) {
      return 0;
    }
    return (aValue < bValue ? -1 : 1) * (isAsc ? 1 : -1);
  }

  sortTableData(sort: Sort) {
    if (!sort.active || sort.direction === '') {
      return;
    }
    this.dataSource.data = [...this.dataSource.data].sort((a, b) => {
      switch (sort.active) {
        case 'unit_code':
          return this.sortCompare(a.unit_code, b.unit_code, sort.direction === 'asc');
        case 'name':
          return this.sortCompare(a.name, b.name, sort.direction === 'asc');
        case 'description':
          return this.sortCompare(
            a.description ?? '',
            b.description ?? '',
            sort.direction === 'asc',
          );
        case 'unit_role':
          return this.sortCompare(a.unit_role, b.unit_role, sort.direction === 'asc');
        case 'teaching_period': {
          return this.sortCompare(a.teaching_period, b.teaching_period, sort.direction === 'asc');
        }
        case 'start_date': {
          return this.sortCompare(
            a.start_date?.getTime() ?? 0,
            b.start_date?.getTime() ?? 0,
            sort.direction === 'asc',
          );
        }
        case 'end_date': {
          return this.sortCompare(
            a.end_date?.getTime() ?? 0,
            b.end_date?.getTime() ?? 0,
            sort.direction === 'asc',
          );
        }
        case 'active':
          return this.sortCompare(+!!a.active, +!!b.active, sort.direction === 'asc');
        default:
          return 0;
      }
    });
  }
}
