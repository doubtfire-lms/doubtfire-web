import {NgTemplateOutlet} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCardModule} from '@angular/material/card';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {EMPTY, Subscription, catchError, finalize, forkJoin, map, of, switchMap, tap} from 'rxjs';
import {
  LocationRoom,
  RoomDetails,
  RoomPlanStatus,
} from 'src/app/api/models/locations/location-room';
import {
  BuildingDetails,
  BuildingFloor,
  CampusBuilding,
  CampusLocationsService,
  FloorDetails,
  FloorLayer,
  FloorLocation,
} from 'src/app/api/services/campus-locations.service';
import {LocationRoomService} from 'src/app/api/services/locations/location-room.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {FloorLayerPreview} from 'src/app/common/tutorial-room/plan-canvas/plan-canvas.component';
import {BuildingFormComponent} from './building-form.component';
import {FloorLayersComponent} from './floor-layers.component';
import {LocationDrafts} from './location-drafts';
import {LocationListComponent} from './location-list.component';
import {createPlanPanPreview} from './plan-pan-preview';
import {RoomEditorComponent, RoomEditorPlan} from './room-editor.component';

@Component({
  selector: 'f-building-locations',
  imports: [
    FormsModule,
    NgTemplateOutlet,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    BuildingFormComponent,
    FloorLayersComponent,
    LocationListComponent,
    RoomEditorComponent,
  ],
  templateUrl: 'building-locations.component.html',
  providers: [LocationDrafts],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BuildingLocationsComponent {
  private readonly api = inject(CampusLocationsService);
  private readonly drafts = inject(LocationDrafts);
  private readonly roomService = inject(LocationRoomService);
  private readonly confirmation = inject(ConfirmationModalService);
  private readonly alerts = inject(AlertService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly campusId = Number(this.route.snapshot.paramMap.get('campusId'));
  private readonly buildingId = Number(this.route.snapshot.paramMap.get('buildingId'));
  private readonly floors = signal<BuildingFloor[]>([]);
  private readonly rooms = signal<LocationRoom[]>([]);
  private readonly pendingLocation = signal<{floorId: number; roomId: number | null} | null>(null);
  private readonly creating = signal<'new-floor' | 'new-room' | null>(null);
  private locationRequest?: Subscription;

  readonly building = signal<CampusBuilding | null>(null);
  readonly campusName = signal('');
  readonly buildingDraft = signal<BuildingDetails | null>(null);
  readonly floorDraft = signal<FloorDetails | null>(null);
  readonly roomDraft = signal<RoomDetails>({roomCode: '', name: ''});
  readonly roomDetailsDraft = signal<RoomDetails | null>(null);
  readonly floorId = signal<number | null>(null);
  readonly layers = signal<FloorLayerPreview[]>([]);
  readonly panPreviews = signal<ReadonlyMap<string, string>>(new Map());
  readonly loading = signal(true);
  readonly roomPlan = signal<(RoomEditorPlan & {id: number}) | null>(null);
  readonly loadingFloor = computed(() => {
    const pending = this.pendingLocation();
    return pending !== null && pending.floorId !== this.floorId();
  });
  readonly loadingRoom = computed(() => this.pendingLocation() !== null && !this.loadingFloor());
  readonly loadingRoomPlan = computed(() => this.pendingLocation()?.roomId != null);
  readonly floorLoaded = computed(() => this.floorId() !== null);
  readonly floorSelection = computed(() => this.pendingLocation()?.floorId ?? this.floorId());
  readonly saving = signal(false);
  readonly childBusy = signal(false);
  readonly busy = computed(() => this.saving() || this.childBusy());

  readonly floorLocation = computed(() => {
    const floorId = this.floorId();
    return floorId === null
      ? null
      : {campusId: this.campusId, buildingId: this.buildingId, floorId};
  });
  readonly selectedFloor = computed(() => this.floors().find(({id}) => id === this.floorId()));
  readonly floorItems = computed(() =>
    this.floors().map(({id, code, display_name}) => ({
      id,
      title: display_name,
      description: code,
      collapsedLabel: code,
    })),
  );
  readonly roomItems = computed(() =>
    this.rooms()
      .map(({id, roomCode, name, active, floorOutline, hasRoomImage}) => ({
        id,
        title: roomCode,
        description: name ?? '',
        inactive: active === false,
        planStatus: [
          floorOutline && floorOutline.length >= 3 && 'Saved room outline',
          hasRoomImage && 'Uploaded room plan',
        ]
          .filter(Boolean)
          .join(' · '),
      }))
      .sort((a, b) => Number(a.inactive) - Number(b.inactive)),
  );
  readonly floorRoomOutlines = computed(() =>
    this.rooms().flatMap(({id, roomCode, active, floorOutline}) =>
      active !== false && floorOutline && floorOutline.length >= 3
        ? [{id, label: roomCode, points: floorOutline}]
        : [],
    ),
  );
  readonly selectedRoom = computed(() => this.rooms().find(({id}) => id === this.roomPlan()?.id));
  readonly roomId = computed(() => (this.creating() ? null : (this.selectedRoom()?.id ?? null)));
  readonly roomSelection = computed(() =>
    this.loadingRoom() ? (this.pendingLocation()?.roomId ?? null) : this.roomId(),
  );
  readonly panel = computed(() => this.creating() ?? (this.selectedRoom() ? 'room' : 'floor'));

  constructor() {
    this.destroyRef.onDestroy(() => this.clearLayerImages());
    this.api
      .getBuilding(this.campusId, this.buildingId)
      .pipe(
        tap(({campus_name, floors, ...building}) => {
          this.building.set(building);
          this.campusName.set(campus_name);
          this.floors.set(floors);
        }),
        finalize(() => this.loading.set(false)),
        switchMap(() => this.route.queryParamMap),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (params) => {
          const requestedFloorId = Number(params.get('floor'));
          const floor = this.floors().find(({id}) => id === requestedFloorId) ?? this.floors()[0];
          this.closeLocationForm();
          if (floor) {
            const roomId =
              floor.id === requestedFloorId ? Number(params.get('room')) || null : null;
            this.loadLocation(floor.id, roomId);
          }
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to load the building.'),
      });
  }

  saveBuilding(details: BuildingDetails): void {
    this.saving.set(true);
    this.api
      .updateBuilding(this.campusId, this.buildingId, details)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (building) => {
          this.building.set(building);
          this.buildingDraft.set(null);
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to save the building.'),
      });
  }

  selectFloor(floorId: number): void {
    this.openLocation(floorId, null);
  }

  private loadLocation(floorId: number, roomId: number | null): void {
    const pending = this.pendingLocation();
    if (pending?.floorId === floorId && pending.roomId === roomId) {
      return;
    }

    this.locationRequest?.unsubscribe();
    const sameFloor = this.floorId() === floorId;
    if (sameFloor && (this.roomPlan()?.id ?? null) === roomId) {
      return;
    }

    this.pendingLocation.set({floorId, roomId});
    const location = {campusId: this.campusId, buildingId: this.buildingId, floorId};
    this.locationRequest = (sameFloor ? of(null) : this.getFloorWithImages(location))
      .pipe(
        switchMap((floorData) => {
          const targetRoom = (floorData?.rooms ?? this.rooms()).find(({id}) => id === roomId);
          const roomPlan = targetRoom ? this.getRoomPlan(location, targetRoom.id) : of(null);
          return roomPlan.pipe(map((plan) => ({floorData, plan})));
        }),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.pendingLocation.set(null)),
      )
      .subscribe({
        next: ({floorData, plan}) => {
          // Swap the visible location only when its plan is ready.
          if (floorData) {
            const {floor, rooms, previews} = floorData;
            this.clearLayerImages();
            this.floorId.set(floor.id);
            this.updateFloorDetails(floor);
            this.rooms.set(rooms);
            this.layers.set(
              previews.map(({layer, image}) => this.createLayerPreview(layer, image)),
            );
            if (previews.some(({image}) => !image)) {
              this.alerts.error('One or more floor layers could not be loaded.');
            }
          }
          this.roomPlan.set(plan);
        },
        error: (response) => {
          this.alerts.error(response.error?.error || 'Unable to load the floor.');
          this.restoreVisibleLocation();
        },
      });
  }

  private getFloorWithImages(location: FloorLocation) {
    return this.api.getFloor(location).pipe(
      switchMap(({layers, rooms, ...floor}) => {
        const images = layers.map((layer) =>
          this.api.getLayerImage(location, layer.id).pipe(
            catchError(() => of(null)),
            map((image) => ({layer, image})),
          ),
        );
        return (images.length ? forkJoin(images) : of([])).pipe(
          map((previews) => ({previews, floor, rooms})),
        );
      }),
    );
  }

  private getRoomPlan(location: FloorLocation, id: number) {
    return this.roomService.get({...location, id}).pipe(
      switchMap(({layout, layouts}) => {
        const image = (layouts ?? [layout]).some((plan) => plan?.source === 'image')
          ? this.api.getRoomImage(location, id).pipe(
              catchError(() => {
                this.alerts.error('Unable to load the saved room image.');
                return of(null);
              }),
            )
          : of(null);
        return image.pipe(map((blob) => ({id, layout, image: blob, ...(layouts && {layouts})})));
      }),
      catchError((response) => {
        this.alerts.error(response.error?.error || 'Unable to open the room plan.');
        if (this.floorLoaded()) {
          this.restoreVisibleLocation();
          return EMPTY;
        }
        return of(null);
      }),
    );
  }

  private restoreVisibleLocation(): void {
    const floorId = this.floorId();
    if (floorId !== null) {
      this.openLocation(floorId, this.roomPlan()?.id ?? null, true);
    }
  }

  editFloor(): void {
    const floor = this.selectedFloor();
    if (floor && this.floorLoaded() && !this.busy()) {
      this.floorDraft.set({...floor});
    }
  }

  createFloor(): void {
    this.creating.set('new-floor');
    this.floorDraft.set({code: '', display_name: '', level: 0});
  }

  cancelFloor(): void {
    const floorId = this.floorId();
    if (this.creating() && floorId !== null) {
      this.selectFloor(floorId);
    } else {
      this.closeLocationForm();
    }
  }

  saveFloor(details: FloorDetails): void {
    if (this.busy()) {
      return;
    }
    const creating = this.panel() === 'new-floor';
    const location = this.floorLocation();
    const request = creating
      ? this.api.createFloor(this.campusId, this.buildingId, details)
      : location && this.api.updateFloor(location, details);
    if (!request) {
      return;
    }
    this.saving.set(true);
    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (floor) => {
          this.updateFloorDetails(floor);
          if (creating) {
            this.selectFloor(floor.id);
          } else {
            if (this.floorId() === floor.id) {
              this.floorDraft.set(null);
            }
            this.alerts.success('Floor details saved.');
          }
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to save the floor.'),
      });
  }

  private updateFloorDetails(floor: BuildingFloor): void {
    this.floors.update((floors) =>
      [...floors.filter(({id}) => id !== floor.id), floor].sort(
        (a, b) => a.level - b.level || a.code.localeCompare(b.code),
      ),
    );
  }

  confirmDeleteFloor(): void {
    const floor = this.selectedFloor();
    const location = this.floorLocation();
    if (!floor || !location || this.busy()) {
      return;
    }
    if (this.rooms().length) {
      this.alerts.error('Remove the rooms on this floor before deleting it.');
      return;
    }

    this.confirmation.show(
      `Delete floor ${floor.code}?`,
      'This permanently deletes the floor and any uploaded floor plan layers.',
      () => this.deleteFloor(location),
      () => undefined,
      'Delete floor',
    );
  }

  private deleteFloor(location: FloorLocation): void {
    if (
      this.destroyRef.destroyed ||
      this.busy() ||
      this.pendingLocation() ||
      this.floorId() !== location.floorId
    ) {
      return;
    }

    const layerIds = this.layers().map(({id}) => id);
    this.saving.set(true);
    this.api
      .deleteFloor(location)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          this.floors.update((floors) => floors.filter(({id}) => id !== location.floorId));
          this.drafts.layers.update((drafts) => {
            const remaining = new Map(drafts);
            for (const id of layerIds) {
              remaining.delete(id);
            }
            return remaining;
          });
          if (this.floorId() === location.floorId) {
            this.clearLayerImages();
            this.rooms.set([]);
            this.roomPlan.set(null);
            this.floorId.set(null);
            if (!this.pendingLocation()) {
              this.openLocation(this.floors()[0]?.id ?? null, null, true);
            }
          }
          this.alerts.success('Floor deleted.');
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to delete the floor.'),
      });
  }

  createRoom(): void {
    this.floorDraft.set(null);
    this.roomDetailsDraft.set(null);
    this.roomDraft.set({roomCode: '', name: ''});
    this.creating.set('new-room');
  }

  selectRoom(id: number): void {
    const floorId = this.floorId();
    if (floorId !== null && !this.loadingFloor()) {
      this.openLocation(floorId, id);
    }
  }

  private openLocation(floorId: number | null, roomId: number | null, replaceUrl = false): void {
    this.closeLocationForm();
    const params = this.route.snapshot.queryParamMap;
    if (
      params.get('floor') === (floorId === null ? null : String(floorId)) &&
      params.get('room') === (roomId === null ? null : String(roomId))
    ) {
      if (floorId !== null) {
        this.loadLocation(floorId, roomId);
      }
      return;
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {floor: floorId, room: roomId},
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }

  private closeLocationForm(): void {
    this.floorDraft.set(null);
    this.roomDetailsDraft.set(null);
    this.creating.set(null);
  }

  saveNewRoom(): void {
    const location = this.floorLocation();
    const {roomCode, name} = this.roomDraft();
    if (!location || !roomCode.trim() || this.busy()) {
      return;
    }
    this.saving.set(true);
    this.roomService
      .createRoom(location, {roomCode: roomCode.trim(), name: name?.trim() || null})
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (room) => {
          if (this.floorId() === location.floorId) {
            this.updateRoom(room);
            this.selectRoom(room.id);
          }
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to create the room.'),
      });
  }

  editRoomDetails(room: LocationRoom): void {
    this.roomDetailsDraft.set({
      roomCode: room.roomCode,
      name: room.name ?? '',
      active: room.active,
    });
  }

  saveRoomDetails(draft: RoomDetails): void {
    const room = this.selectedRoom();
    const location = this.floorLocation();
    const roomCode = draft.roomCode.trim();
    if (!room || this.roomDetailsDraft() !== draft || !location || !roomCode || this.busy()) {
      return;
    }
    const name = draft.name?.trim() || null;
    const changes: Partial<RoomDetails> = {
      ...(roomCode !== room.roomCode && {roomCode}),
      ...(name !== (room.name ?? null) && {name}),
      ...(draft.active !== room.active && {active: draft.active}),
    };
    if (!Object.keys(changes).length) {
      this.roomDetailsDraft.set(null);
      return;
    }
    this.saving.set(true);
    this.roomService
      .updateRoom(location, room.id, changes)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (updated) => {
          if (this.floorId() === location.floorId) {
            this.updateRoom(updated);
            this.roomDetailsDraft.set(null);
          }
        },
        error: (response) => this.alerts.error(response.error?.error || 'Unable to save the room.'),
      });
  }

  confirmDeleteRoom(id: number): void {
    const location = this.floorLocation();
    const room = this.rooms().find((record) => record.id === id);
    if (!location || !room || this.busy()) {
      return;
    }

    this.confirmation.show(
      `Delete room ${room.roomCode}?`,
      'This permanently deletes the room, its outline, table markers, and any uploaded room image.',
      () => this.deleteRoom(location, id),
      () => undefined,
      'Delete room',
    );
  }

  private deleteRoom(location: FloorLocation, id: number): void {
    if (
      this.destroyRef.destroyed ||
      this.busy() ||
      this.loadingFloor() ||
      this.floorId() !== location.floorId
    ) {
      return;
    }

    this.saving.set(true);
    this.roomService
      .delete<void>({...location, id})
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          this.drafts.rooms.delete(id);
          if (this.floorId() === location.floorId) {
            this.rooms.update((rooms) => rooms.filter((room) => room.id !== id));
            if (this.roomPlan()?.id === id) {
              this.roomPlan.set(null);
              if (!this.loadingRoom()) {
                this.selectFloor(location.floorId);
              }
            } else if (this.pendingLocation()?.roomId === id) {
              this.restoreVisibleLocation();
            }
          }
          this.alerts.success('Room deleted.');
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to delete the room.'),
      });
  }

  private updateRoom(room: LocationRoom): void {
    this.rooms.update((rooms) => {
      const previous = rooms.find(({id}) => id === room.id);
      room.floorOutline ??= previous?.floorOutline;
      room.hasRoomImage ??= previous?.hasRoomImage;
      return [...rooms.filter(({id}) => id !== room.id), room].sort((a, b) =>
        a.roomCode.localeCompare(b.roomCode),
      );
    });
  }

  updateRoomPlanStatus(roomId: number, status: RoomPlanStatus): void {
    this.rooms.update((rooms) =>
      rooms.map((room) =>
        room.id === roomId ? Object.assign(new LocationRoom(), room, status) : room,
      ),
    );
  }

  addLayer({layer, image}: {layer: FloorLayer; image: Blob | null}): void {
    this.layers.update((layers) => [...layers, this.createLayerPreview(layer, image)]);
  }

  updateLayer(layer: FloorLayer): void {
    this.layers.update((layers) =>
      layers.map((current) => (current.id === layer.id ? {...current, ...layer} : current)),
    );
  }

  removeLayer(id: number): void {
    const url = this.layers().find((layer) => layer.id === id)?.url;
    if (url) {
      this.releaseLayerPreview(url);
    }
    this.layers.update((layers) => layers.filter((layer) => layer.id !== id));
  }

  private createLayerPreview(layer: FloorLayer, image: Blob | null): FloorLayerPreview {
    const url = image ? URL.createObjectURL(image) : null;
    if (url && image?.type === 'image/svg+xml') {
      void createPlanPanPreview(url).then((preview) => {
        if (!preview) {
          return;
        }
        if (this.layers().some((current) => current.url === url)) {
          this.panPreviews.update((previews) => new Map(previews).set(url, preview));
        } else {
          URL.revokeObjectURL(preview);
        }
      });
    }
    return {...layer, url, contentType: image?.type};
  }

  private releaseLayerPreview(url: string): void {
    URL.revokeObjectURL(url);
    const preview = this.panPreviews().get(url);
    if (preview) {
      URL.revokeObjectURL(preview);
      this.panPreviews.update((previews) => {
        const remaining = new Map(previews);
        remaining.delete(url);
        return remaining;
      });
    }
  }

  private clearLayerImages(): void {
    this.layers().forEach(({url}) => {
      if (url) {
        this.releaseLayerPreview(url);
      }
    });
    this.layers.set([]);
  }
}
