import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {MatCardModule} from '@angular/material/card';
import {MatIconModule} from '@angular/material/icon';

@Component({
  selector: 'f-dashboard-count-card',
  imports: [MatCardModule, MatIconModule],
  host: {class: 'flex w-full'},
  templateUrl: './dashboard-count-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardCountCardComponent {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly count = input.required<number | 'Unavailable' | null>();
}
