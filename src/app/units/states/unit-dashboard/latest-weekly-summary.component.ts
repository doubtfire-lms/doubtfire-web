import {AsyncPipe, DatePipe} from '@angular/common';
import {ChangeDetectionStrategy, Component, Input, OnChanges, inject} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {Observable, catchError, map, of} from 'rxjs';
import {WeeklySummary} from 'src/app/api/models/notification';
import {NotificationService} from 'src/app/api/services/notification.service';

@Component({
  selector: 'f-latest-weekly-summary',
  imports: [AsyncPipe, DatePipe, MatCardModule],
  host: {class: 'block'},
  templateUrl: './latest-weekly-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LatestWeeklySummaryComponent implements OnChanges {
  @Input({required: true}) unitId: number;
  @Input({required: true}) unitRoleId: number;

  private readonly notificationService = inject(NotificationService);
  protected result$: Observable<{summary: WeeklySummary | null; unavailable: boolean}>;

  ngOnChanges(): void {
    this.result$ = this.notificationService
      .getStaffWeeklySummary(this.unitId, this.unitRoleId)
      .pipe(
        map((summary) => ({summary, unavailable: false})),
        catchError(() => of({summary: null, unavailable: true})),
      );
  }
}
