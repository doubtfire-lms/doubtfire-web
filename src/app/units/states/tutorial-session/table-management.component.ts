import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {outputToObservable, toObservable, toSignal} from '@angular/core/rxjs-interop';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import {Observable, catchError, exhaustMap, of, takeUntil, timeout} from 'rxjs';
import {TutorialSession} from 'src/app/api/models/tutorial-session';
import {
  SessionStudent,
  TutorialSessionService,
} from 'src/app/api/services/tutorial-session.service';

@Component({
  selector: 'f-table-management',
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule, MatSelectModule],
  templateUrl: 'table-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableManagementComponent {
  private readonly sessions = inject(TutorialSessionService);
  readonly session = input.required<TutorialSession>();
  readonly tableId = input.required<number>();
  readonly disabled = input.required<boolean>();
  readonly closePanel = output<void>();
  readonly save = output<Observable<void>>();
  private readonly writes = outputToObservable(this.save);
  readonly search = signal('');
  readonly table = computed(() =>
    this.session().tables.find((table) => table.id === this.tableId()),
  );

  // Follow the room's polling cycle only while the management panel is open.
  readonly students = toSignal(
    toObservable(this.session).pipe(
      exhaustMap(({id}) =>
        this.sessions.getAllocations(id).pipe(
          takeUntil(this.writes),
          timeout(15_000),
          catchError(() => of(null)),
        ),
      ),
    ),
  );
  readonly allocated = computed(
    () => this.students()?.filter((student) => student.table_id === this.tableId()) ?? [],
  );
  readonly checkedIn = computed(
    () =>
      this.students()?.filter((student) => student.current_table_id === this.tableId()).length ?? 0,
  );
  readonly candidates = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) {
      return [];
    }

    return (
      this.students()?.filter(
        (student) =>
          student.table_id !== this.tableId() &&
          `${student.name} ${student.student_id ?? ''}`.toLowerCase().includes(query),
      ) ?? []
    );
  });
  readonly visibleCandidates = computed(() => this.candidates().slice(0, 10));

  tableLabel(id: number): string {
    return this.session().tables.find((table) => table.id === id)?.label;
  }

  changeAccess(change: MatSelectChange): void {
    const table = this.table();
    change.source.value = table.access;
    this.save.emit(this.sessions.setTableAccess(this.session().id, table, change.value));
  }

  allocate(student: SessionStudent, tableId: number | null): void {
    this.save.emit(this.sessions.setAllocation(this.session().id, student, tableId));
  }
}
