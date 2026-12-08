import {Component, signal} from '@angular/core';
import {ReactiveFormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatTooltipModule} from '@angular/material/tooltip';
import {FloorPlanMapperComponent} from './floor-plan-mapper/floor-plan-mapper.component';
import {RoomTableMapperComponent} from './room-table-mapper/room-table-mapper.component';

@Component({
  selector: 'df-room-management',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
    FloorPlanMapperComponent,
    RoomTableMapperComponent,
  ],
  templateUrl: './room-management.component.html',
})
export class RoomManagementComponent {
  protected readonly mapper = signal<'floor' | 'room' | null>(null);
}
