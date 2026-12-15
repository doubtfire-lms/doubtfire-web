import {ChangeDetectionStrategy, Component, Input} from '@angular/core';

@Component({
  selector: 'f-chip',
  templateUrl: './chip.component.html',
  styleUrls: ['./chip.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FChipComponent {
  @Input() compact = false;
}
