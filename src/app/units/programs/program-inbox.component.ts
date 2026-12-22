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
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {RouterLink} from '@angular/router';
import {Subscription, finalize} from 'rxjs';
import {ProgramInboxItem} from 'src/app/api/models/program';
import {Unit} from 'src/app/api/models/unit';
import {ProgramInboxService} from 'src/app/api/services/program.service';

@Component({
  selector: 'f-program-inbox',
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    RouterLink,
  ],
  templateUrl: './program-inbox.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class ProgramInboxComponent implements OnChanges {
  @Input({required: true}) unit: Unit;
  private readonly service = inject(ProgramInboxService);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;
  private items: ProgramInboxItem[] = [];
  units: [number, string][] = [];
  definitions: [string, string][] = [];
  groups: string[] = [];
  visible: ProgramInboxItem[] = [];
  mine = false;
  busy = false;
  error = false;
  search = '';
  unitId = 0;
  task = '';
  group = '';

  ngOnChanges(): void {
    this.items = [];
    this.clear();
    this.refresh();
  }

  refresh(): void {
    this.request?.unsubscribe();
    this.error = false;
    this.busy = true;
    this.request = this.service
      .forProgram(this.unit.id, this.mine)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.busy = false;
        }),
      )
      .subscribe({
        next: (rows) => {
          this.items = rows;
          this.units = Array.from(new Map(rows.map((row) => [row.unitId, row.unitCode])));
          this.definitions = Array.from(
            new Map(
              rows.map((row) => [
                row.filterKey,
                (row.sourceId ? '' : row.unitCode + ' · ') + row.abbreviation + ' ' + row.taskName,
              ]),
            ),
          );
          this.groups = Array.from(new Set(rows.flatMap((row) => row.groups))).sort();
          this.filter();
        },
        error: () => {
          this.error = true;
        },
      });
  }

  clear(): void {
    this.unitId = 0;
    this.task = '';
    this.group = '';
    this.search = '';
    this.filter();
  }

  filter(): void {
    const term = this.search.trim().toLowerCase();
    this.visible = this.items.filter(
      (row) =>
        (!this.unitId || row.unitId === this.unitId) &&
        (!this.task || row.filterKey === this.task) &&
        (!this.group || row.groups.includes(this.group)) &&
        [row.studentName, row.abbreviation, row.taskName, row.unitCode]
          .join(' ')
          .toLowerCase()
          .includes(term),
    );
  }
}
