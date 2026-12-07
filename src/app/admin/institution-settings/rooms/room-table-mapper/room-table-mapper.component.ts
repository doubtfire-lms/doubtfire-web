import {pointer} from 'd3';
import {Component, DestroyRef, computed, inject, signal} from '@angular/core';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {MatAutocompleteModule} from '@angular/material/autocomplete';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {catchError, distinctUntilChanged, finalize, of, switchMap} from 'rxjs';
import {Campus, CampusService} from 'src/app/api/models/doubtfire-model';
import {CampusBuilding, RoomPreviewService} from 'src/app/api/services/room-preview.service';

interface RoomDraft {
  campus: Campus;
  building: string;
  level: string;
  roomCode: string;
}

interface TableMarker {
  id: number;
  label: string;
  x: number;
  y: number;
}

interface FloorPlan {
  file: File;
  url: string;
  width: number;
  height: number;
}

@Component({
  selector: 'df-room-table-mapper',
  imports: [
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './room-table-mapper.component.html',
})
export class RoomTableMapperComponent {
  private readonly previewService = inject(RoomPreviewService);
  protected readonly saving = signal(false);
  protected readonly roomError = signal('');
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

  protected readonly buildingStatus = signal('');
  private readonly buildings = signal<CampusBuilding[]>([]);
  private readonly buildingCode = toSignal(this.form.controls.building.valueChanges, {
    initialValue: '',
  });
  private readonly levelCode = toSignal(this.form.controls.level.valueChanges, {initialValue: ''});
  protected readonly buildingOptions = computed(() => {
    const query = this.buildingCode().trim().toLowerCase();
    return this.buildings().filter(
      ({code, full_name}) =>
        code.toLowerCase().includes(query) || full_name.toLowerCase().includes(query),
    );
  });
  protected readonly levelOptions = computed(() => {
    const code = this.buildingCode().trim().toLowerCase();
    const building = this.buildings().find((item) => item.code.toLowerCase() === code);
    const query = this.levelCode().trim().toLowerCase();
    return (
      building?.floors.filter(
        (floor) =>
          floor.code.toLowerCase().includes(query) ||
          floor.display_name.toLowerCase().includes(query),
      ) ?? []
    );
  });

  readonly tableRadiusFraction = 0.03;
  readonly plan = signal<FloorPlan | null>(null);
  readonly tables = signal<TableMarker[]>([]);
  readonly selectedId = signal<number | null>(null);
  readonly selectedTable = computed(() =>
    this.tables().find((table) => table.id === this.selectedId()),
  );
  readonly labelError = signal('');
  private nextNumber = 1;
  private drag?: {id: number; pointerId: number; offsetX: number; offsetY: number};
  readonly editing = signal(false);
  readonly loading = signal(false);
  readonly error = signal('');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.form.controls.building.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => this.form.controls.level.reset());

    this.form.controls.campus.valueChanges
      .pipe(
        distinctUntilChanged(),
        switchMap((campus) => {
          this.form.controls.building.reset();
          this.form.controls.level.reset();
          this.buildings.set([]);
          this.buildingStatus.set('');
          if (!campus) {
            return of([]);
          }
          return this.previewService.listBuildings(campus.id).pipe(
            catchError(() => {
              this.buildingStatus.set(
                'Unable to load saved buildings. Enter the building code and level manually.',
              );
              return of([]);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((buildings) => this.buildings.set(buildings));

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

    this.destroyRef.onDestroy(() => {
      const plan = this.plan();
      if (plan) {
        URL.revokeObjectURL(plan.url);
      }
    });
  }

  protected saveRoom(formDirective: FormGroupDirective): void {
    const {campus, building, level, roomCode} = this.form.getRawValue();
    const plan = this.plan();
    if (this.form.invalid || !campus || !plan || this.loading() || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.roomError.set('');
    this.form.disable({emitEvent: false});
    this.previewService
      .saveImageRoom(
        campus.id,
        {
          building,
          level,
          room_code: roomCode,
        },
        plan.file,
        this.tables(),
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.saving.set(false);
          this.form.enable({emitEvent: false});
        }),
      )
      .subscribe({
        next: (room) => {
          this.rooms.update((rooms) => [
            ...rooms,
            {campus, building: room.building, level: room.level, roomCode: room.room_code},
          ]);
          formDirective.resetForm();
          this.clearPlan();
        },
        error: (err) =>
          this.roomError.set(err.error?.error ?? 'Unable to save the room and layout.'),
      });
  }

  async selectPlan(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    this.error.set('');
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      this.error.set('Choose a PNG or JPEG floor plan.');
      return;
    }

    this.loading.set(true);
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
      if (this.destroyRef.destroyed) {
        URL.revokeObjectURL(url);
        return;
      }
      const previous = this.plan();
      this.plan.set({file, url, width: image.naturalWidth, height: image.naturalHeight});
      if (previous) {
        URL.revokeObjectURL(previous.url);
      }
      this.tables.set([]);
      this.selectTable(null);
      this.nextNumber = 1;
      this.editing.set(true);
    } catch {
      URL.revokeObjectURL(url);
      this.error.set('This image could not be opened. Choose another PNG or JPEG.');
    } finally {
      this.loading.set(false);
    }
  }

  labelSize(label: string, radius: number): number {
    return Math.min(radius, (1.8 * radius) / label.length);
  }

  clearPlan(): void {
    const plan = this.plan();
    if (plan) {
      URL.revokeObjectURL(plan.url);
    }
    this.plan.set(null);
    this.tables.set([]);
    this.selectTable(null);
    this.editing.set(false);
    this.error.set('');
  }

  selectTable(id: number | null): void {
    this.selectedId.set(id);
    this.labelError.set('');
    this.drag = undefined;
  }

  addTable(event: MouseEvent, map: Element): void {
    const plan = this.plan();
    if (!plan || !(map instanceof SVGSVGElement)) {
      return;
    }

    const [x, y] = pointer(event, map);
    while (this.tables().some((table) => table.label === String(this.nextNumber))) {
      this.nextNumber++;
    }
    const id = this.nextNumber++;
    this.tables.update((tables) => [
      ...tables,
      {id, label: String(id), x: x / plan.width, y: y / plan.height},
    ]);
    this.selectTable(id);
  }

  startDrag(event: PointerEvent, map: Element, table: TableMarker): void {
    const plan = this.plan();
    if (!plan || !(map instanceof SVGSVGElement) || !event.isPrimary || event.button !== 0) {
      return;
    }

    this.selectTable(table.id);
    const [x, y] = pointer(event, map);
    (event.currentTarget as SVGGElement).setPointerCapture(event.pointerId);
    this.drag = {
      id: table.id,
      pointerId: event.pointerId,
      offsetX: table.x - x / plan.width,
      offsetY: table.y - y / plan.height,
    };
  }

  moveTable(event: PointerEvent, map: Element): void {
    const drag = this.drag;
    const plan = this.plan();
    if (!drag || drag.pointerId !== event.pointerId || !plan || !(map instanceof SVGSVGElement)) {
      return;
    }

    const [x, y] = pointer(event, map);
    const position = {
      x: Math.max(0, Math.min(1, x / plan.width + drag.offsetX)),
      y: Math.max(0, Math.min(1, y / plan.height + drag.offsetY)),
    };
    this.tables.update((tables) =>
      tables.map((table) => (table.id === drag.id ? {...table, ...position} : table)),
    );
  }

  endDrag(event: PointerEvent): void {
    if (event.pointerId === this.drag?.pointerId) {
      this.drag = undefined;
    }
  }

  renameTable(value: string): void {
    const id = this.selectedId();
    const label = value.trim();
    if (!label) {
      this.labelError.set('Enter a table label.');
      return;
    }
    if (
      this.tables().some(
        (table) => table.id !== id && table.label.toLowerCase() === label.toLowerCase(),
      )
    ) {
      this.labelError.set('That label is already in use.');
      return;
    }
    this.tables.update((tables) =>
      tables.map((table) => (table.id === id ? {...table, label} : table)),
    );
    this.labelError.set('');
  }

  deleteSelected(): void {
    this.tables.update((tables) => tables.filter((table) => table.id !== this.selectedId()));
    this.selectTable(null);
  }
}
