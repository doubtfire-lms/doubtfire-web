import {ChangeDetectionStrategy, Component, input, output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {BuildingDetails} from 'src/app/api/services/campus-locations.service';

@Component({
  selector: 'f-building-form',
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: 'building-form.component.html',
})
export class BuildingFormComponent {
  readonly title = input.required<string>();
  readonly details = input.required<BuildingDetails>();
  readonly busy = input.required<boolean>();
  readonly saved = output<BuildingDetails>();
  readonly cancelled = output<void>();
}
