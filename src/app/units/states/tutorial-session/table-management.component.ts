import {ChangeDetectionStrategy, Component, computed, inject, input, output} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatSelectChange, MatSelectModule} from '@angular/material/select';
import {Observable} from 'rxjs';
import {TutorialSession} from 'src/app/api/models/tutorial-session';
import {
  SessionStudent,
  TutorialSessionService,
} from 'src/app/api/services/tutorial-session.service';
import {SessionStudentSearchComponent} from './session-student-search.component';

@Component({
  selector: 'f-table-management',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatSelectModule,
    SessionStudentSearchComponent,
  ],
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
  readonly students = input.required<SessionStudent[] | null | undefined>();
  readonly table = computed(() =>
    this.session().tables.find((table) => table.id === this.tableId()),
  );

  readonly seated = computed(() =>
    this.students()?.filter(
      (student) =>
        student.table_id === this.tableId() || student.current_table_id === this.tableId(),
    ),
  );

  changeAccess(change: MatSelectChange): void {
    const table = this.table();
    change.source.value = table.access;
    this.save.emit(this.sessions.setTableAccess(this.session().id, table, change.value));
  }

  allocate(student: SessionStudent): void {
    this.save.emit(this.sessions.setAllocation(this.session().id, student, this.tableId()));
  }

  remove(student: SessionStudent): void {
    this.save.emit(this.sessions.removeFromTable(this.session().id, this.tableId(), student));
  }
}
