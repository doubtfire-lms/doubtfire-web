import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {distinctUntilChanged, map} from 'rxjs';
import {TutorialRoomEntryService} from 'src/app/common/tutorial-timetable/tutorial-room-entry.service';
import {UnitTimetableTutorial} from 'src/app/common/tutorial-timetable/tutorial-timetable.component';
import {TutorialTimetableService} from 'src/app/common/tutorial-timetable/tutorial-timetable.service';

@Component({
  selector: 'f-unit-tutorial-timetable',
  templateUrl: 'unit-tutorial-timetable.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UnitTutorialTimetableComponent {
  private readonly timetable = inject(TutorialTimetableService);
  private readonly roomEntry = inject(TutorialRoomEntryService);
  readonly joining = this.roomEntry.joining;

  readonly loadWeek$ = inject(ActivatedRoute).parent.paramMap.pipe(
    map((params) => Number(params.get('unitId'))),
    distinctUntilChanged(),
    map((unitId) => (weekStart: string) => this.timetable.loadWeek('units', unitId, weekStart)),
  );

  enterRoom(tutorial: UnitTimetableTutorial, close: () => void): void {
    this.roomEntry.enterRoom(tutorial, close);
  }
}
