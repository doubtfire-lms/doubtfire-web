import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {catchError, of} from 'rxjs';
import {StudentLearningModuleService} from 'src/app/api/services/student-learning-module.service';

@Component({
  selector: 'f-student-modules',
  templateUrl: './student-modules.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StudentModulesComponent {
  public readonly modules$ = inject(StudentLearningModuleService)
    .query()
    .pipe(catchError(() => of([])));
}
