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
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatTooltipModule} from '@angular/material/tooltip';
import {
  Observable,
  Subject,
  catchError,
  distinctUntilChanged,
  finalize,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import {Campus, CampusService} from 'src/app/api/models/doubtfire-model';
import {
  CampusBuilding,
  ImageRoom,
  RoomMarker,
  RoomPreviewService,
  SavedRoomTables,
} from 'src/app/api/services/room-preview.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';

interface PlanImage {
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
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTooltipModule,
  ],
  templateUrl: './room-table-mapper.component.html',
})
export class RoomTableMapperComponent {
  private readonly confirmation = inject(ConfirmationModalService);
  private readonly previewService = inject(RoomPreviewService);
  protected readonly saving = signal(false);
  protected readonly roomError = signal('');
  protected readonly campuses = signal<Campus[]>([]);
  protected readonly campusStatus = signal('Loading campuses…');
  protected readonly form = new FormGroup({
    campus: new FormControl<Campus | null>(null, Validators.required),
    building: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(50)],
    }),
    buildingName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
    level: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(10)],
    }),
    roomCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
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
  private readonly selectedBuilding = computed(() => {
    const code = this.buildingCode().trim().toLowerCase();
    return this.buildings().find((item) => item.code.toLowerCase() === code);
  });
  protected readonly levelOptions = computed(() => {
    const query = this.levelCode().trim().toLowerCase();
    return (
      this.selectedBuilding()?.floors.filter(
        (floor) =>
          floor.code.toLowerCase().includes(query) ||
          floor.display_name.toLowerCase().includes(query),
      ) ?? []
    );
  });

  readonly tableRadiusFraction = 0.03;
  readonly plan = signal<(PlanImage & {file: File}) | null>(null);
  private readonly refreshSavedRooms: Subject<void> = new Subject();
  protected readonly savedRooms = signal<ImageRoom[]>([]);
  protected readonly campusNames = computed(
    () => new Map(this.campuses().map(({id, name}) => [id, name])),
  );
  protected readonly roomDetails = new FormGroup({
    campus_id: new FormControl<number | null>(null, Validators.required),
    building: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    }),
    building_name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
    level: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(50)],
    }),
    room_code: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)],
    }),
  });
  protected readonly savedRoom: FormControl<ImageRoom | null> = new FormControl(null);
  protected readonly savedStatus = signal('');
  protected readonly listStatus = signal('');
  protected readonly savedView = signal<(SavedRoomTables & {plan: PlanImage}) | null>(null);
  private readonly savedTableDraft = signal<RoomMarker[] | null>(null);
  protected readonly editingSaved = computed(() => this.savedTableDraft() !== null);
  protected readonly displayedTables = computed(
    () => this.savedTableDraft() ?? this.savedView()?.tables ?? this.tables(),
  );
  protected readonly editable = computed(() =>
    this.savedView() ? this.editingSaved() : this.editing(),
  );
  readonly tables = signal<RoomMarker[]>([]);
  readonly selectedId = signal<number | null>(null);
  readonly selectedTable = computed(() =>
    this.displayedTables().find((table) => table.id === this.selectedId()),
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
      .subscribe(() => {
        this.form.controls.level.reset();
        this.form.controls.buildingName.reset(this.savedBuildingName());
      });

    this.form.controls.campus.valueChanges
      .pipe(
        distinctUntilChanged(),
        switchMap((campus) => {
          this.form.controls.building.reset();
          this.form.controls.buildingName.reset();
          this.form.controls.level.reset();
          this.buildings.set([]);
          this.buildingStatus.set('');
          if (!campus) {
            return of([]);
          }
          return this.previewService.listBuildings(campus.id).pipe(
            catchError(() => {
              this.buildingStatus.set(
                'Unable to load saved buildings. Enter the building details manually.',
              );
              return of([]);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((buildings) => {
        this.buildings.set(buildings);
        const name = this.savedBuildingName();
        if (name && this.form.controls.buildingName.pristine) {
          this.form.controls.buildingName.setValue(name);
        }
      });

    this.refreshSavedRooms
      .pipe(
        startWith(undefined),
        switchMap(() => {
          this.listStatus.set('Loading saved rooms…');
          return this.previewService.listImageRooms().pipe(
            catchError(() => {
              this.listStatus.set('Unable to load saved image rooms.');
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((rooms) => {
        if (rooms) {
          this.savedRooms.set(rooms);
          this.listStatus.set('');
        }
      });

    this.savedRoom.valueChanges
      .pipe(
        switchMap((room) => {
          const previous = this.savedView();
          if (previous) {
            URL.revokeObjectURL(previous.plan.url);
          }
          this.savedView.set(null);
          this.savedStatus.set('');
          if (!room) {
            return of(null);
          }
          this.savedStatus.set('Opening saved layout…');
          return this.previewService.openImageRoom(room.campus_id, room.id).pipe(
            switchMap(({layout, image}) =>
              this.decodeSavedPlan(image).pipe(map((plan) => ({plan, ...layout}))),
            ),
            catchError(() => {
              this.savedStatus.set('Unable to open this room layout.');
              return of(null);
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((view) => {
        if (view) {
          this.savedView.set(view);
          this.savedTableDraft.set(view.tables);
          this.savedStatus.set('');
          this.selectTable(null);
        }
      });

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
      const saved = this.savedView();
      if (saved) {
        URL.revokeObjectURL(saved.plan.url);
      }
      const plan = this.plan();
      if (plan) {
        URL.revokeObjectURL(plan.url);
      }
    });
  }

  private decodeSavedPlan(blob: Blob): Observable<PlanImage> {
    return new Observable((subscriber) => {
      const url = URL.createObjectURL(blob);
      const image = new Image();
      let displayed = false;
      image.onload = () => {
        displayed = true;
        subscriber.next({url, width: image.naturalWidth, height: image.naturalHeight});
        subscriber.complete();
      };
      image.onerror = () => subscriber.error(new Error('Unreadable room image'));
      image.src = url;
      return () => {
        image.onload = image.onerror = null;
        if (!displayed) {
          URL.revokeObjectURL(url);
        }
      };
    });
  }

  private savedBuildingName(): string {
    const building = this.selectedBuilding();
    return building && building.full_name !== building.code ? building.full_name : '';
  }

  protected saveRoom(formDirective: FormGroupDirective): void {
    const {campus, building, buildingName, level, roomCode} = this.form.getRawValue();
    const plan = this.plan();
    if (
      this.savedRoom.value ||
      this.form.invalid ||
      !campus ||
      !plan ||
      this.loading() ||
      this.saving()
    ) {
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
          building_name: buildingName.trim(),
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
        next: () => {
          formDirective.resetForm();
          this.form.controls.campus.setValue(campus);
          this.clearPlan();
          this.refreshSavedRooms.next();
        },
        error: (err) =>
          this.roomError.set(err.error?.error ?? 'Unable to save the room and layout.'),
      });
  }

  protected openRoomEditor(room: ImageRoom): void {
    this.roomDetails.reset(room);
    this.savedRoom.setValue(room);
  }

  protected saveRoomEdits(): void {
    const room = this.savedRoom.value;
    const view = this.savedView();
    const draft = this.savedTableDraft();
    const {campus_id, building, building_name, level, room_code} = this.roomDetails.getRawValue();
    if (!room || !view || !draft || !campus_id || this.roomDetails.invalid || this.saving()) {
      return;
    }

    const details = this.roomDetails.dirty
      ? {
          campus_id,
          building: building.trim(),
          building_name: building_name.trim(),
          level: level.trim(),
          room_code: room_code.trim(),
        }
      : undefined;

    this.saving.set(true);
    this.savedStatus.set('');
    this.previewService
      .updateImageRoom(room, view.tables_revision, draft, details)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          this.closeSavedLayout();
          this.refreshSavedRooms.next();
          this.savedStatus.set('Room changes saved.');
        },
        error: (err) => this.savedStatus.set(err.error?.error ?? 'Unable to save room changes.'),
      });
  }

  protected closeSavedLayout(): void {
    this.savedTableDraft.set(null);
    this.selectTable(null);
    this.savedRoom.reset();
  }

  protected confirmDeleteLayout(): void {
    const room = this.savedRoom.value;
    const view = this.savedView();
    if (!room || !view || this.saving()) {
      return;
    }

    this.confirmation.show(
      'Delete room layout?',
      `Delete the saved image and table markers for ${room.building} / ${room.level} / ${room.room_code}? The room and its tutorial assignments will stay registered.`,
      () => {
        this.saving.set(true);
        this.savedStatus.set('');
        this.previewService
          .deleteImageRoomLayout(room, view)
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.saving.set(false)),
          )
          .subscribe({
            next: () => {
              this.closeSavedLayout();
              this.savedRooms.update((rooms) => rooms.filter(({id}) => id !== room.id));
              this.savedStatus.set('Room layout deleted.');
            },
            error: (err) =>
              this.savedStatus.set(err.error?.error ?? 'Unable to delete room layout.'),
          });
      },
      undefined,
      'Delete layout',
    );
  }

  private updateTables(update: (tables: RoomMarker[]) => RoomMarker[]): void {
    const draft = this.savedTableDraft();
    if (draft) {
      this.savedTableDraft.set(update(draft));
    } else {
      this.tables.update(update);
    }
  }

  async selectPlan(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    this.error.set('');
    if (!['image/jpeg', 'image/png', 'image/svg+xml'].includes(file.type)) {
      this.error.set('Choose a PNG, JPEG, or SVG floor plan.');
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
      this.error.set('This image could not be opened. Choose another PNG, JPEG, or SVG.');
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
    const plan = this.savedView()?.plan ?? this.plan();
    if (!this.editable() || !plan || !(map instanceof SVGSVGElement)) {
      return;
    }

    const [x, y] = pointer(event, map);
    while (this.displayedTables().some((table) => table.label === String(this.nextNumber))) {
      this.nextNumber++;
    }
    const label = String(this.nextNumber++);
    const id = -Number(label);
    this.updateTables((tables) => [
      ...tables,
      {
        id,
        label,
        x: Math.max(0, Math.min(1, x / plan.width)),
        y: Math.max(0, Math.min(1, y / plan.height)),
      },
    ]);
    this.selectTable(id);
  }

  startDrag(event: PointerEvent, map: Element, table: RoomMarker): void {
    const plan = this.savedView()?.plan ?? this.plan();
    if (
      !this.editable() ||
      !plan ||
      !(map instanceof SVGSVGElement) ||
      !event.isPrimary ||
      event.button !== 0
    ) {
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
    const plan = this.savedView()?.plan ?? this.plan();
    if (!drag || drag.pointerId !== event.pointerId || !plan || !(map instanceof SVGSVGElement)) {
      return;
    }

    const [x, y] = pointer(event, map);
    const position = {
      x: Math.max(0, Math.min(1, x / plan.width + drag.offsetX)),
      y: Math.max(0, Math.min(1, y / plan.height + drag.offsetY)),
    };
    this.updateTables((tables) =>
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
      this.displayedTables().some(
        (table) => table.id !== id && table.label.toLowerCase() === label.toLowerCase(),
      )
    ) {
      this.labelError.set('That label is already in use.');
      return;
    }
    this.updateTables((tables) =>
      tables.map((table) => (table.id === id ? {...table, label} : table)),
    );
    this.labelError.set('');
  }

  deleteSelected(): void {
    this.updateTables((tables) => tables.filter((table) => table.id !== this.selectedId()));
    this.selectTable(null);
  }
}
