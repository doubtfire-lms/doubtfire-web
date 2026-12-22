import {DatePipe} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Input,
  OnChanges,
  inject,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatSelectModule} from '@angular/material/select';
import {RouterLink} from '@angular/router';
import {Observable, Subscription, finalize} from 'rxjs';
import {Program, ProgramGroupRule} from 'src/app/api/models/program';
import {Unit} from 'src/app/api/models/unit';
import {ProgramService} from 'src/app/api/services/program.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {AlertService} from 'src/app/common/services/alert.service';

@Component({
  selector: 'f-program-settings',
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    RouterLink,
  ],
  templateUrl: './program-settings.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ProgramSettingsComponent implements OnChanges {
  @Input({required: true}) unit: Unit;
  private readonly programs = inject(ProgramService);
  private readonly units = inject(UnitService);
  private readonly alerts = inject(AlertService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  program?: Program;
  childId?: number;
  confirmUnlink?: number;
  busy = false;
  error = '';

  ngOnChanges(): void {
    this.program = undefined;
    this.load();
  }

  load(): void {
    this.run(this.programs.get({id: this.unit.id}));
  }

  start(): void {
    this.run(this.programs.start(this.unit.id), 'Program created');
  }

  link(): void {
    if (this.childId) {
      this.run(this.programs.link(this.unit.id, this.childId), 'Unit linked', this.childId);
    }
  }

  unlink(childId: number): void {
    this.run(this.programs.unlink(this.unit.id, childId), 'Unit unlinked', childId);
  }

  saveRule(rule: ProgramGroupRule): void {
    this.run(this.programs.saveRule(this.unit.id, rule), 'Enrolment rule saved');
  }

  private run(action: Observable<Program>, message?: string, changedChild?: number): void {
    this.request?.unsubscribe();
    this.busy = true;
    this.error = '';
    this.request = action
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.busy = false;
        }),
      )
      .subscribe({
        next: (program) => {
          this.program = program;
          this.unit.programDefinitionId = program.definition?.id;
          this.childId = undefined;
          this.confirmUnlink = undefined;
          if (message) {
            this.alerts.success(message);
          }
          if (changedChild && this.units.cache.get(changedChild)) {
            this.units
              .loadDetails(changedChild, true)
              .pipe(takeUntilDestroyed(this.destroyRef))
              .subscribe({
                error: () =>
                  this.alerts.error('Refresh the child Unit to see the latest settings.'),
              });
          }
        },
        error: (error) => {
          this.error = error?.error?.error ?? error?.message ?? String(error);
        },
      });
  }
}
