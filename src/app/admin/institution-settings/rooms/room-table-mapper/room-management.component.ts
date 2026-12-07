import {Component, DestroyRef, inject, signal} from '@angular/core';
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
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {finalize} from 'rxjs';
import {Campus, CampusService} from 'src/app/api/models/doubtfire-model';
import {RoomPreviewService} from 'src/app/api/services/room-preview.service';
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
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './room-management.component.html',
})
export class RoomManagementComponent {
  private readonly previewService = inject(RoomPreviewService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly saving = signal(false);
  protected readonly roomError = signal('');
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

  protected saveRoom(formDirective: FormGroupDirective, mapper: RoomTableMapperComponent): void {
    const {campus, building, level, roomCode} = this.form.getRawValue();
    const plan = mapper.plan();
    if (this.form.invalid || !campus || !plan || mapper.loading() || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.roomError.set('');
    this.form.disable();
    this.previewService
      .saveImageRoom(campus.id, {
        building,
        level,
        room_code: roomCode,
      }, plan.file, mapper.tables())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.saving.set(false);
          this.form.enable();
        }),
      )
      .subscribe({
        next: (room) => {
          this.rooms.update((rooms) => [
            ...rooms,
            {campus, building: room.building, level: room.level, roomCode: room.room_code},
          ]);
          formDirective.resetForm();
          mapper.clearPlan();
        },
        error: (err) => this.roomError.set(err.error?.error ?? 'Unable to save the room and layout.'),
      });
  }
}
