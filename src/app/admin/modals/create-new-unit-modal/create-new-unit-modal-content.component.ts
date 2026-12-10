import {ChangeDetectionStrategy, Component, OnInit, inject} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {Router} from '@angular/router';
import {TeachingPeriod} from 'src/app/api/models/teaching-period';
import {TeachingPeriodService} from 'src/app/api/services/teaching-period.service';
import {UnitRoleService} from 'src/app/api/services/unit-role.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {UserService} from 'src/app/api/services/user.service';
import {AlertService} from 'src/app/common/services/alert.service';

@Component({
  selector: 'create-new-unit-modal-content',
  templateUrl: 'create-new-unit-modal-content.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateNewUnitModalContentComponent implements OnInit {
  constructor(
    private dialogRef: MatDialogRef<CreateNewUnitModalContentComponent>,
    private unitService: UnitService,
    private unitRoleService: UnitRoleService,
    private teachingPeriodsService: TeachingPeriodService,
    private alerts: AlertService,
    private userService: UserService,
    private router: Router,
  ) {}
  private readonly kind = inject<{kind?: 'unit' | 'module'}>(MAT_DIALOG_DATA, {optional: true})
    ?.kind;
  learningModule = this.kind === 'module';
  showDates = false;

  get canChooseModule(): boolean {
    const role = this.userService.currentUser?.role;
    return !this.kind && (role === 'Admin' || role === 'Convenor');
  }

  startDate: Date;
  endDate: Date;
  lastTeachingDate: Date;
  selectedTeachingPeriod: number = null;
  teachingPeriods: TeachingPeriod[];

  ngOnInit(): void {
    if (this.kind !== 'module') {
      this.teachingPeriodsService.fetchAll().subscribe((teachingPeriods) => {
        this.teachingPeriods = teachingPeriods;
      });
    }
  }

  public createUnit(unit: {
    unitName: string;
    unitCode: string;
    selectedTeachingPeriod: number;
  }): void {
    let newUnit;

    if (this.learningModule) {
      newUnit = {code: unit.unitCode, name: unit.unitName, learning_module: true};
    } else if (this.selectedTeachingPeriod === null) {
      newUnit = {
        code: unit.unitCode,
        name: unit.unitName,
        start_date: this.startDate,
        end_date: this.endDate,
        last_teaching_date: this.lastTeachingDate || this.endDate,
      };
    } else {
      newUnit = {
        code: unit.unitCode,
        name: unit.unitName,
        teaching_period_id: this.selectedTeachingPeriod,
      };
    }

    this.unitService
      .create({
        unit: newUnit,
      })
      .subscribe({
        next: (unit) => {
          this.alerts.success(
            `${unit.learningModule ? 'Module' : 'Unit'} ${unit.code} - ${unit.name} has been created.`,
          );
          this.dialogRef.close(unit);
          if (unit.learningModule) {
            const ownRole = unit.staffCache.currentValues.find(
              (role) => role.user?.id === this.userService.currentUser.id,
            );
            if (ownRole) {
              this.unitRoleService.cache.add(ownRole);
            }
            void this.router.navigate(['/units', unit.id, 'admin', 'tasks']);
          }
        },
        error: (error) => {
          this.alerts.error(`Unit Creation Failed: ${error}`);
        },
      });
  }
  public handleChangeTeachingPeriod(teachingPeriod: number | string): void {
    if (typeof teachingPeriod === 'string') {
      this.showDates = true;
    } else {
      this.showDates = false;
      this.selectedTeachingPeriod = teachingPeriod;
    }
  }
}
