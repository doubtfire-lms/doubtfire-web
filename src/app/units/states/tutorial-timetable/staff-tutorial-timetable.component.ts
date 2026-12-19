import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {distinctUntilChanged, map} from 'rxjs';
import {StaffTutorialService} from 'src/app/common/tutorial-timetable/staff-tutorial.service';
import {UnitTimetableTutorial} from 'src/app/common/tutorial-timetable/tutorial-timetable.component';

@Component({
  selector: 'f-staff-tutorial-timetable',
  templateUrl: 'staff-tutorial-timetable.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StaffTutorialTimetableComponent {
  private readonly tutorials = inject(StaffTutorialService);
  readonly joining = this.tutorials.joining;

  readonly loadWeek$ = inject(ActivatedRoute).parent.paramMap.pipe(
    map((params) => Number(params.get('unitId'))),
    distinctUntilChanged(),
    map((unitId) => (weekStart: string) => this.tutorials.loadWeek(unitId, weekStart)),
  );

  enterRoom(tutorial: UnitTimetableTutorial, close: () => void): void {
    this.tutorials.enterRoom(tutorial, close);
  }
}
