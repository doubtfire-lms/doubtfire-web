import {Component, signal} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {FloorPlanMapperComponent} from './floor-plan-mapper/floor-plan-mapper.component';
import {RoomTableMapperComponent} from './room-table-mapper/room-table-mapper.component';

@Component({
  selector: 'df-room-management',
  imports: [MatButtonModule, FloorPlanMapperComponent, RoomTableMapperComponent],
  templateUrl: './room-management.component.html',
})
export class RoomManagementComponent {
  protected readonly mapper = signal<'floor' | 'room' | null>(null);
}
