import {ChangeDetectionStrategy, Component, computed, input, model, output} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {TutorialSession} from 'src/app/api/models/tutorial-session';
import {SessionStudent} from 'src/app/api/services/tutorial-session.service';

@Component({
  selector: 'f-session-student-search',
  imports: [MatButtonModule, MatFormFieldModule, MatIconModule, MatInputModule],
  templateUrl: 'session-student-search.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SessionStudentSearchComponent {
  readonly session = input.required<TutorialSession>();
  readonly students = input.required<SessionStudent[] | null | undefined>();
  readonly tableId = input<number>();
  readonly disabled = input(false);
  readonly allocate = output<SessionStudent>();
  readonly search = model('');

  readonly matches = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) {
      return [];
    }

    const tableId = this.tableId();
    return (this.students() ?? []).filter((student) => {
      const eligible = tableId
        ? student.table_id !== tableId
        : student.table_id || student.current_table_id;
      return (
        eligible && `${student.name} ${student.student_id ?? ''}`.toLowerCase().includes(query)
      );
    });
  });
  readonly visibleMatches = computed(() => this.matches().slice(0, 10));

  tableLabel(id: number): string {
    return this.session().tables.find((table) => table.id === id)?.label;
  }
}
