import {Component, inject, signal} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {Campus, CampusService} from 'src/app/api/models/doubtfire-model';
import {FloorPlanComponent} from 'src/app/units/states/edit/directives/unit-room-management/floor-plan/floor-plan.component';
import {RoomTableMapperComponent} from './room-table-mapper.component';

interface RoomDraft {
  campus: Campus;
  building: string;
  level: string;
  roomCode: string;
}

@Component({
  selector: 'df-room-management',
  imports: [
    FloorPlanComponent,
    ReactiveFormsModule,
    RoomTableMapperComponent,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './room-management.component.html',
})
export class RoomManagementComponent {
  protected readonly mapper = signal<'floor' | 'room' | null>(null);
  protected readonly campuses = signal<Campus[]>([]);
  protected readonly rooms = signal<RoomDraft[]>([]);
  protected readonly campusStatus = signal('Loading campuses…');
  protected readonly form = new FormGroup({
    campus: new FormControl<Campus | null>(null, Validators.required),
    building: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    }),
    level: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(50)],
    }),
    roomCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
  });

  constructor() {
    inject(CampusService)
      .query()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (campuses) => {
          this.campuses.set(campuses);
          this.campusStatus.set(campuses.length ? '' : 'Add a campus before adding a room.');
        },
        error: () => this.campusStatus.set('Unable to load campuses.'),
      });
  }

  protected addRoom(formDirective: FormGroupDirective): void {
    const {campus, building, level, roomCode} = this.form.getRawValue();
    if (this.form.invalid || !campus) {
      return;
    }

    const room = {
      campus,
      building: building.trim(),
      level: level.trim(),
      roomCode: roomCode.trim(),
    };
    this.rooms.update((rooms) => [...rooms, room]);
    formDirective.resetForm();
  }
}
