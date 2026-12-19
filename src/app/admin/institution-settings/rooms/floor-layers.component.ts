import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatListModule} from '@angular/material/list';
import {MatSliderModule} from '@angular/material/slider';
import {EMPTY, catchError, concatMap, finalize, from, map, of, switchMap} from 'rxjs';
import {
  CampusLocationsService,
  FloorLayer,
  FloorLocation,
  LayerAlignment,
} from 'src/app/api/services/campus-locations.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {
  FloorLayerPreview,
  FloorRoomOutline,
  PlanCanvasComponent,
} from 'src/app/common/tutorial-room/plan-canvas/plan-canvas.component';
import {LocationDrafts} from './location-drafts';

export const PLAN_IMAGE_TYPES =
  '.png,.jpg,.jpeg,.webp,.svg,image/png,image/jpeg,image/webp,image/svg+xml';

const OFFSET_ADJUSTMENT = {min: -10, max: 10, step: 0.01, precision: 4};
const ALIGNMENT_ADJUSTMENTS = {
  offset_x: OFFSET_ADJUSTMENT,
  offset_y: OFFSET_ADJUSTMENT,
  scale: {min: 0.01, max: 20, step: 0.05, precision: 3},
};

@Component({
  selector: 'f-floor-layers',
  imports: [
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatSliderModule,
    PlanCanvasComponent,
  ],
  templateUrl: 'floor-layers.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FloorLayersComponent {
  private readonly api = inject(CampusLocationsService);
  private readonly alerts = inject(AlertService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly drafts = inject(LocationDrafts).layers;

  readonly location = input.required<FloorLocation>();
  readonly layers = input.required<FloorLayerPreview[]>();
  readonly roomOutlines = input<FloorRoomOutline[]>([]);
  readonly panPreviews = input<ReadonlyMap<string, string>>(new Map());
  readonly selectRoom = output<number>();
  readonly busyChange = output<boolean>();
  readonly layerAdded = output<{layer: FloorLayer; image: Blob | null}>();
  readonly layerUpdated = output<FloorLayer>();
  readonly layerRemoved = output<number>();
  readonly imageTypes = PLAN_IMAGE_TYPES;
  readonly busy = signal(false);
  readonly selected = signal<number | null>(null);
  readonly highlightedImageUrl = computed(() => {
    const layer = this.layers().find(({id}) => id === this.selected());
    return layer?.contentType === 'image/svg+xml' ? layer.url : null;
  });
  readonly draft = computed((): LayerAlignment | null => {
    const layer = this.layers().find(({id}) => id === this.selected());
    if (!layer) {
      return null;
    }
    const {name, rotation, scale, offset_x, offset_y, opacity} = layer;
    return this.drafts().get(layer.id) ?? {name, rotation, scale, offset_x, offset_y, opacity};
  });
  readonly pendingEdits = computed<ReadonlyMap<number, LayerAlignment>>(() => {
    const drafts = this.drafts();
    const pending: Map<number, LayerAlignment> = new Map();
    for (const layer of this.layers()) {
      const draft = drafts.get(layer.id);
      if (
        draft &&
        (draft.name.trim() !== layer.name.trim() ||
          (draft.rotation - layer.rotation) % 360 !== 0 ||
          draft.scale !== layer.scale ||
          draft.offset_x !== layer.offset_x ||
          draft.offset_y !== layer.offset_y ||
          draft.opacity !== layer.opacity)
      ) {
        pending.set(layer.id, draft);
      }
    }
    return pending;
  });
  readonly hasUnsavedChanges = computed(() => {
    const id = this.selected();
    return id !== null && this.pendingEdits().has(id);
  });
  readonly preview = computed(() => {
    const pending = this.pendingEdits();
    return this.layers().map((layer) => {
      const draft = pending.get(layer.id);
      return draft ? {...layer, ...draft} : layer;
    });
  });

  selectLayer(id: number): void {
    if (id === this.selected() || this.busy()) {
      return;
    }
    if (this.layers().some((layer) => layer.id === id)) {
      this.selected.set(id);
    }
  }

  edit<K extends keyof LayerAlignment>(field: K, value: LayerAlignment[K]): void {
    const id = this.selected();
    const draft = this.draft();
    if (id !== null && draft && !this.busy()) {
      this.drafts.update((drafts) => new Map(drafts).set(id, {...draft, [field]: value}));
    }
  }

  rotate(degrees: -90 | 90): void {
    const draft = this.draft();
    if (draft) {
      this.edit('rotation', (((draft.rotation + degrees) % 360) + 360) % 360);
    }
  }

  adjustAlignment(field: keyof typeof ALIGNMENT_ADJUSTMENTS, direction: -1 | 1): void {
    const draft = this.draft();
    if (draft) {
      const {min, max, step, precision} = ALIGNMENT_ADJUSTMENTS[field];
      const value = Number((draft[field] + direction * step).toFixed(precision));
      this.edit(field, Math.max(min, Math.min(max, value)));
    }
  }

  upload(input: HTMLInputElement): void {
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (!files.length) {
      return;
    }
    const location = this.location();
    this.setBusy(true);
    from(files)
      .pipe(
        concatMap((file) =>
          this.api.addLayer(location, file).pipe(
            switchMap((layer) =>
              this.api.getLayerImage(location, layer.id).pipe(
                catchError(() => of(null)),
                map((image) => ({layer, image})),
              ),
            ),
            catchError((response) => {
              this.alerts.error(response.error?.error || `Unable to upload ${file.name}.`);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.setBusy(false)),
      )
      .subscribe((result) => {
        this.layerAdded.emit(result);
        if (this.selected() === null) {
          this.selected.set(result.layer.id);
        }
      });
  }

  save(id = this.selected()): void {
    if (id === null || this.busy()) {
      return;
    }
    const draft = this.pendingEdits().get(id);
    if (!draft?.name.trim()) {
      return;
    }
    this.setBusy(true);
    this.api
      .updateLayer(this.location(), id, draft)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.setBusy(false)),
      )
      .subscribe({
        next: (layer) => {
          this.layerUpdated.emit(layer);
          this.clearDraft(id);
          this.alerts.success('Floor layer saved.');
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to save the layer.'),
      });
  }

  remove(id: number): void {
    const layer = this.layers().find((item) => item.id === id);
    if (!layer || this.busy()) {
      return;
    }
    const name = this.pendingEdits().get(id)?.name.trim() || layer.name;
    if (!window.confirm(`Delete the layer “${name}” from the floor plan?`)) {
      return;
    }
    this.setBusy(true);
    this.api
      .removeLayer(this.location(), id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.setBusy(false)),
      )
      .subscribe({
        next: () => {
          this.layerRemoved.emit(id);
          if (this.selected() === id) {
            this.selected.set(null);
          }
          this.clearDraft(id);
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to remove the layer.'),
      });
  }

  private clearDraft(id: number): void {
    this.drafts.update((drafts) => {
      const next = new Map(drafts);
      next.delete(id);
      return next;
    });
  }

  private setBusy(value: boolean): void {
    this.busy.set(value);
    this.busyChange.emit(value);
  }
}
