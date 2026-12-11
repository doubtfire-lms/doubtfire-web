import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  TemplateRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatMenuModule} from '@angular/material/menu';
import {MatTooltipModule} from '@angular/material/tooltip';
import {finalize} from 'rxjs';
import {LocationRoom} from 'src/app/api/models/locations/location-room';
import {
  DEFAULT_ROOM_PLAN_ORIENTATION,
  RoomPlanOrientation,
} from 'src/app/api/models/locations/room-plan-orientation';
import {
  CampusLocationsService,
  FloorLocation,
  PlanPoint,
  RoomPlan,
  RoomTable,
} from 'src/app/api/services/campus-locations.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {PLAN_IMAGE_TYPES} from './floor-layers.component';
import {FloorLayerPreview, PlanCanvasComponent} from './plan-canvas.component';
import {OutlineMode, pointInRoomOutline, validRoomOutline} from './room-outline';

export interface RoomEditorPlan {
  layout: RoomPlan | null;
  image: Blob | null;
}

function samePlanPoint(a: PlanPoint, b: PlanPoint): boolean {
  // Room points are stored to six decimal places.
  return a.x.toFixed(6) === b.x.toFixed(6) && a.y.toFixed(6) === b.y.toFixed(6);
}

@Component({
  selector: 'f-room-editor',
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatMenuModule,
    MatTooltipModule,
    PlanCanvasComponent,
  ],
  templateUrl: 'room-editor.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RoomEditorComponent implements OnInit {
  private readonly api = inject(CampusLocationsService);
  private readonly alerts = inject(AlertService);
  private readonly confirmation = inject(ConfirmationModalService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly tableNumberDialog =
    viewChild.required<TemplateRef<unknown>>('tableNumberDialog');
  private readonly saved = signal<RoomPlan | null>(null);
  private readonly sourceChoice = signal<RoomPlan['source'] | null>(null);
  private readonly imageFile = signal<File | null>(null);
  private readonly uploadedUrl = signal<string | null>(null);
  private readonly savedImageUrl = signal<string | null>(null);
  private readonly tables = signal<Record<RoomPlan['source'], RoomTable[]>>({floor: [], image: []});
  private nextDraftId = -1;

  readonly location = input.required<FloorLocation>();
  readonly room = input.required<LocationRoom>();
  readonly floorLayers = input.required<FloorLayerPreview[]>();
  readonly initialPlan = input.required<RoomEditorPlan>();
  readonly busyChange = output<boolean>();

  readonly imageTypes = PLAN_IMAGE_TYPES;
  readonly busy = signal(false);
  readonly mask = signal<PlanPoint[]>([]);
  readonly outline = signal<{mode: OutlineMode; points: PlanPoint[]} | null>(null);
  readonly rotationDraft = signal<number | null>(null);
  readonly addingTables = signal(false);
  readonly selectedTableId = signal<number | null>(null);

  readonly canUseFloor = computed(() => this.floorLayers().some(({url}) => url));
  private readonly savedSource = computed(
    () => this.saved()?.source ?? (this.canUseFloor() ? 'floor' : null),
  );
  readonly source = computed(() => this.sourceChoice() ?? this.savedSource());
  readonly hasRoomImage = computed(() => this.saved()?.source === 'image' || !!this.uploadedUrl());
  readonly images = computed(() => {
    if (this.source() === 'floor') {
      return this.floorLayers();
    }
    const url = this.uploadedUrl() ?? this.savedImageUrl();
    return url ? [{url, rotation: 0, scale: 1, offset_x: 0, offset_y: 0, opacity: 1}] : [];
  });
  readonly markers = computed(() => {
    const source = this.source();
    return source ? this.tables()[source] : [];
  });
  readonly planReady = computed(() => this.images().some(({url}) => !!url));
  private readonly savedOrientation = computed<RoomPlanOrientation>(() => ({
    rotation: this.saved()?.rotation ?? DEFAULT_ROOM_PLAN_ORIENTATION.rotation,
    scale: this.saved()?.scale ?? DEFAULT_ROOM_PLAN_ORIENTATION.scale,
  }));
  readonly previewOrientation = computed(() => {
    const saved = this.savedOrientation();
    return {...saved, rotation: this.rotationDraft() ?? saved.rotation};
  });
  readonly hasUnsavedChanges = computed(() => {
    const source = this.source();
    if (source !== this.savedSource() || (source === 'image' && this.imageFile())) {
      return true;
    }

    const rotation = this.rotationDraft();
    if (rotation !== null && rotation !== this.savedOrientation().rotation) {
      return true;
    }

    const saved = this.saved();
    const mask = source === 'floor' ? (this.outline()?.points ?? this.mask()) : [];
    const savedMask = saved?.mask_points ?? [];
    const tables = this.markers();
    const savedTables = saved?.tables ?? [];
    return (
      mask.length !== savedMask.length ||
      mask.some((point, index) => !samePlanPoint(point, savedMask[index])) ||
      tables.length !== savedTables.length ||
      tables.some((table, index) => {
        const previous = savedTables[index];
        return (
          table.id !== previous.id ||
          table.label !== previous.label ||
          !samePlanPoint(table, previous)
        );
      })
    );
  });
  readonly canResetPlan = computed(() => {
    const layout = this.saved();
    const {rotation, scale} = this.savedOrientation();
    return (
      !!layout &&
      (layout.source === 'image' ||
        layout.mask_points.length > 0 ||
        layout.tables.length > 0 ||
        rotation % 360 !== 0 ||
        scale !== DEFAULT_ROOM_PLAN_ORIENTATION.scale)
    );
  });
  readonly canFinishOutline = computed(() => validRoomOutline(this.outline()?.points ?? []));
  readonly tablesValid = computed(() => {
    const labels = this.markers().map(({label}) => label.trim());
    return labels.every((label) => label.length > 0) && new Set(labels).size === labels.length;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.revoke(this.uploadedUrl());
      this.revoke(this.savedImageUrl());
    });
  }

  ngOnInit(): void {
    const {layout, image} = this.initialPlan();
    this.applySaved(layout);
    this.savedImageUrl.set(image ? URL.createObjectURL(image) : null);
  }

  changeSource(source: RoomPlan['source']): void {
    this.sourceChoice.set(source);
    this.outline.set(null);
    this.rotationDraft.set(null);
    this.addingTables.set(false);
    this.selectedTableId.set(null);
  }

  uploadImage(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      this.alerts.error('Plans must be 10 MB or smaller.');
      return;
    }
    this.revoke(this.uploadedUrl());
    this.uploadedUrl.set(URL.createObjectURL(file));
    this.imageFile.set(file);
    this.changeSource('image');
  }

  startOutline(mode: OutlineMode = 'outline'): void {
    this.addingTables.set(false);
    this.selectedTableId.set(null);
    this.outline.set({mode, points: mode === 'edit-outline' ? [...this.mask()] : []});
  }

  startPlanOrientation(): void {
    this.addingTables.set(false);
    this.selectedTableId.set(null);
    this.rotationDraft.set(this.savedOrientation().rotation);
  }

  rotatePlan(degrees: -90 | 90): void {
    this.rotationDraft.update((rotation) => {
      if (rotation === null) {
        return null;
      }
      const next = (((rotation + degrees) % 360) + 360) % 360;
      const saved = this.savedOrientation().rotation;
      return (next - saved) % 360 === 0 ? saved : next;
    });
  }

  savePlanOrientation(): void {
    const source = this.source();
    if (source && this.rotationDraft() !== null && this.hasUnsavedChanges() && this.planReady()) {
      this.persistPlan(source, this.mask(), this.previewOrientation());
    }
  }

  changeOutline(points: PlanPoint[]): void {
    if (!this.busy()) {
      this.outline.update((draft) => draft && {...draft, points});
    }
  }

  closeOutline(points = this.outline()?.points ?? []): void {
    if (validRoomOutline(points)) {
      this.outline.set({mode: 'edit-outline', points});
    } else {
      this.alerts.error('Draw a room outline with at least three corners and no crossing edges.');
    }
  }

  finishOutline(): void {
    const draft = this.outline();
    if (
      this.source() === 'floor' &&
      draft?.mode === 'edit-outline' &&
      this.canFinishOutline() &&
      this.hasUnsavedChanges()
    ) {
      this.persistPlan('floor', draft.points);
    }
  }

  placePoint(point: PlanPoint): void {
    const draft = this.outline();
    if (draft?.mode === 'outline') {
      this.changeOutline([...draft.points, point]);
      return;
    }
    if (!this.addingTables()) {
      return;
    }
    const mask = this.mask();
    if (this.source() === 'floor' && mask.length >= 3 && !pointInRoomOutline(point, mask)) {
      this.alerts.message('Place the table inside the room outline.');
      return;
    }

    const markers = this.markers();
    const next =
      markers.reduce(
        (highest, {label}) =>
          /^\d{1,9}$/.test(label) ? Math.max(highest, Number(label)) : highest,
        0,
      ) + 1;
    this.setMarkers([...markers, {...point, id: this.nextDraftId--, label: String(next)}]);
  }

  editTableNumber(id: number): void {
    const table = this.markers().find((marker) => marker.id === id);
    if (!table || this.busy()) {
      return;
    }
    this.dialog
      .open<unknown, RoomTable, string>(this.tableNumberDialog(), {data: table, width: '20rem'})
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((label) => {
        if (label && label !== table.label && this.canUseTableNumber(id, label)) {
          this.setMarkers(
            this.markers().map((marker) => (marker.id === id ? {...marker, label} : marker)),
          );
        }
      });
  }

  canUseTableNumber(id: number, label: string | null): boolean {
    const trimmed = label?.trim();
    return (
      !!trimmed &&
      this.markers().every((table) => table.id === id || table.label.trim() !== trimmed)
    );
  }

  moveTable({id, x, y}: Pick<RoomTable, 'id' | 'x' | 'y'>): void {
    if (!this.busy()) {
      this.setMarkers(this.markers().map((table) => (table.id === id ? {...table, x, y} : table)));
    }
  }

  removeTable(id: number): void {
    this.setMarkers(this.markers().filter((table) => table.id !== id));
    this.selectedTableId.set(null);
  }

  savePlan(): void {
    const source = this.source();
    if (
      source &&
      this.planReady() &&
      this.outline() === null &&
      this.rotationDraft() === null &&
      this.hasUnsavedChanges()
    ) {
      this.persistPlan(source, this.mask());
    }
  }

  private persistPlan(
    source: RoomPlan['source'],
    mask: PlanPoint[],
    orientation = this.savedOrientation(),
  ): void {
    if (this.busy()) {
      return;
    }
    if (!this.tablesValid()) {
      this.alerts.error('Give each table a unique number before saving.');
      return;
    }
    const tables = this.markers();
    if (
      source === 'floor' &&
      mask.length >= 3 &&
      tables.some((point) => !pointInRoomOutline(point, mask))
    ) {
      this.alerts.error('Remove the tables outside the new room outline before saving.');
      return;
    }
    this.setBusy(true);
    this.api
      .saveRoomPlan(
        this.location(),
        this.room().id,
        this.saved(),
        source,
        mask,
        tables,
        this.imageFile(),
        orientation,
      )
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.setBusy(false)),
      )
      .subscribe({
        next: (layout) => {
          if (layout.source === 'image' && this.uploadedUrl()) {
            this.revoke(this.savedImageUrl());
            this.savedImageUrl.set(this.uploadedUrl());
          } else if (layout.source === 'floor') {
            this.revoke(this.savedImageUrl());
            this.savedImageUrl.set(null);
            this.revoke(this.uploadedUrl());
          }
          this.uploadedUrl.set(null);
          this.imageFile.set(null);
          this.applySaved(layout);
          this.alerts.success('Room plan saved.');
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to save the room plan.'),
      });
  }

  confirmResetPlan(): void {
    const layout = this.saved();
    if (!layout || !this.canResetPlan() || this.busy()) {
      return;
    }

    const message = `This clears the outline, table markers, orientation, and any uploaded image for ${this.room().roomCode}.`;
    const fallback = this.canUseFloor() ? ' The room will use the shared floor plan.' : '';
    this.confirmation.show(
      'Reset room plan',
      message + fallback,
      () => this.resetPlan(layout),
      () => undefined,
      'Reset plan',
    );
  }

  private resetPlan(layout: RoomPlan): void {
    if (this.destroyRef.destroyed || this.busy() || this.saved() !== layout) {
      return;
    }
    this.setBusy(true);
    this.api
      .removeRoomPlan(this.location(), this.room().id, layout)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.setBusy(false)),
      )
      .subscribe({
        next: () => {
          this.revoke(this.savedImageUrl());
          this.revoke(this.uploadedUrl());
          this.savedImageUrl.set(null);
          this.uploadedUrl.set(null);
          this.imageFile.set(null);
          this.applySaved(null);
          this.alerts.success('Room plan reset.');
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to reset the room plan.'),
      });
  }

  private applySaved(layout: RoomPlan | null): void {
    this.saved.set(layout);
    this.sourceChoice.set(null);
    this.mask.set(layout?.mask_points ?? []);
    this.tables.set({
      floor: layout?.source === 'floor' ? layout.tables : [],
      image: layout?.source === 'image' ? layout.tables : [],
    });
    this.outline.set(null);
    this.rotationDraft.set(null);
    this.addingTables.set(false);
    this.selectedTableId.set(null);
  }

  private setMarkers(markers: RoomTable[]): void {
    const source = this.source();
    if (source) {
      this.tables.update((tables) => ({...tables, [source]: markers}));
    }
  }

  private setBusy(value: boolean): void {
    this.busy.set(value);
    this.busyChange.emit(value);
  }

  private revoke(url: string | null): void {
    if (url) {
      URL.revokeObjectURL(url);
    }
  }
}
