import {CommonModule} from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {Subscription, finalize, switchMap} from 'rxjs';
import {Campus, CampusService} from 'src/app/api/models/doubtfire-model';
import {
  AvailableRoom,
  CampusBuilding,
  FloorLayerDetails,
  FloorRoom as Room,
  RoomPreviewService,
  RoomTable,
  SavedRoomLayout,
} from 'src/app/api/services/room-preview.service';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {SvgLayer, importSvgShapes} from './floor-plan-svg-import';

interface Point {
  x: number;
  y: number;
}

interface FloorLayer extends FloorLayerDetails {
  source: string;
  file: File;
}

interface FloorDraft {
  campus?: string;
  campusId?: number;
  building: string;
  fullName?: string;
  addressLine1?: string;
  addressLine2?: string;
  level: string;
  layers: FloorLayer[];
  rooms: Room[];
}

type EditorMode = 'pan' | 'polygon' | 'rectangle' | 'edit' | 'view' | 'tables';

const FLOOR_WIDTH = 1200;
const FLOOR_HEIGHT = (FLOOR_WIDTH * 59.3886880060309) / 123.249190160073;
const MAX_ZOOM = 256;

@Component({
  selector: 'df-floor-plan-mapper',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './floor-plan-mapper.component.html',
})
export class FloorPlanMapperComponent implements OnInit, AfterViewInit {
  @ViewChild('viewport') viewport!: ElementRef<HTMLDivElement>;
  @ViewChild('selectionOutline') selectionOutline?: ElementRef<SVGGElement>;
  @ViewChild('edgeLayerGroup') edgeLayerGroup?: ElementRef<SVGGElement>;

  edgeLayerId = '';
  readonly edgeDrawing = signal<SvgLayer | null>(null);
  readonly edgeStatus = signal('');
  selectedEdges: Set<number> = new Set();
  assignedEdges: Set<number> = new Set();
  tableNumber: number | null = 1;
  editingTable?: RoomTable;
  private edgeRequest = 0;

  readonly floorWidth = FLOOR_WIDTH;
  readonly floorHeight = FLOOR_HEIGHT;
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly campusService = inject(CampusService);
  private readonly destroyRef = inject(DestroyRef);
  readonly campuses = signal<Campus[]>([]);
  readonly campusPrompt = signal('Loading campuses…');
  readonly manualEntry = Symbol('manual entry');
  readonly buildings = signal<CampusBuilding[]>([]);
  readonly buildingLookupMessage = signal('');
  readonly infoMessage = signal('');
  importedLevels: string[] = [];
  private importedBuildingCode?: string;
  private buildingLookup?: Subscription;
  private infoRequest = 0;
  floor: FloorDraft = {campus: '', building: '', level: '', layers: [], rooms: []};
  readonly lastLayoutDeleted = output<void>();
  readonly savedRoomNames: Map<string, string> = new Map();
  private readonly confirmation = inject(ConfirmationModalService);
  readonly planSaved = output<void>();
  readonly saving = signal(false);
  readonly savedRoom = input<SavedRoomLayout | null>(null);
  readonly loading = signal(false);
  readonly loadFailed = signal(false);
  readonly revision = signal<string | undefined>(undefined);
  private planId: string = crypto.randomUUID();
  private savedLayerIds: Set<string> = new Set();
  mode: EditorMode = 'pan';
  selectedLayerId = '';
  selectedRoomId = '';
  draftName = 'Room 1';
  draftPoints: Point[] = [];
  draftRectangle: {start: Point; end: Point} | null = null;
  zoom = 1;
  panX = 0;
  panY = 0;
  message = 'Upload a whole-floor drawing to start mapping rooms.';
  private panDrag: {pointerId: number; x: number; y: number} | null = null;
  private vertexDrag: {pointerId: number; index: number} | null = null;
  private readonly previewService = inject(RoomPreviewService);

  get selectedLayer(): FloorLayer | undefined {
    return this.floor.layers.find((layer) => layer.id === this.selectedLayerId);
  }

  get selectedRoom(): Room | undefined {
    return this.floor.rooms.find((room) => room.id === this.selectedRoomId);
  }

  get viewingRoom(): Room | undefined {
    return this.mode === 'view' || this.mode === 'tables' ? this.selectedRoom : undefined;
  }

  isSvgLayer(layer: FloorLayer): boolean {
    return layer.source.startsWith('data:image/svg+xml');
  }

  startTables(room: Room): void {
    this.editingTable = undefined;
    this.viewRoom(room);
    this.mode = 'tables';
    this.tableNumber = this.nextTableNumber(room);
    const layer = this.floor.layers.find((item) => item.visible && this.isSvgLayer(item));
    void this.loadEdges(layer?.id ?? '');
    this.message = 'Select the SVG edges that make up one table, then assign its number.';
  }

  async loadEdges(layerId: string): Promise<void> {
    const request = ++this.edgeRequest;
    this.edgeLayerId = layerId;
    this.selectedEdges = new Set();
    this.refreshAssignedEdges();
    this.edgeDrawing.set(null);
    const layer = this.floor.layers.find((item) => item.id === layerId);
    if (!layer) {
      this.edgeStatus.set('Show or upload an SVG layer to select its edges.');
      return;
    }
    this.edgeStatus.set('Loading SVG edges…');
    try {
      const response = await fetch(layer.source);
      if (!response.ok) {
        throw new Error();
      }
      const drawing = importSvgShapes(await response.text());
      if (request !== this.edgeRequest) {
        return;
      }
      this.edgeDrawing.set(drawing);
      this.edgeStatus.set(drawing.shapes.length ? '' : 'This SVG contains no selectable edges.');
    } catch {
      if (request === this.edgeRequest) {
        this.edgeStatus.set('Could not read the edges in this SVG layer.');
      }
    }
  }

  toggleEdge(index: number, event: PointerEvent): void {
    if (event.button !== 0 || event.altKey) {
      return;
    }
    event.stopPropagation();
    if (this.assignedEdges.has(index)) {
      return;
    }
    if (this.selectedEdges.has(index)) {
      this.selectedEdges.delete(index);
    } else {
      this.selectedEdges.add(index);
    }
  }

  private refreshAssignedEdges(): void {
    const tables = this.selectedRoom?.tables ?? [];
    this.assignedEdges = new Set(
      tables.filter((table) => table.layerId === this.edgeLayerId).flatMap((table) => table.edges),
    );
  }

  private nextTableNumber(room: Room): number {
    let number = 1;
    while (this.labelInUse(room, String(number))) {
      number++;
    }
    return number;
  }

  assignTable(): void {
    const room = this.selectedRoom;
    const number = this.tableNumber;
    const outline = this.selectionOutline?.nativeElement;
    const layerMatrix = this.edgeLayerGroup?.nativeElement.getScreenCTM();
    const outlineMatrix = outline?.getScreenCTM();
    if (!room || !outline || !layerMatrix || !outlineMatrix || !this.selectedEdges.size) {
      return;
    }
    if (
      number === null ||
      !Number.isSafeInteger(number) ||
      number < 1 ||
      this.labelInUse(room, String(number))
    ) {
      this.message = 'Choose an unused positive table number for this room.';
      return;
    }
    const bounds = outline.getBBox();
    const center = new DOMPoint(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    const {x, y} = center.matrixTransform(outlineMatrix).matrixTransform(layerMatrix.inverse());
    const table = {
      number,
      layerId: this.edgeLayerId,
      edges: [...this.selectedEdges],
      anchor: {x, y},
    };
    (room.tables ??= []).push(table);
    this.selectedEdges.clear();
    this.refreshAssignedEdges();
    this.tableNumber = this.nextTableNumber(room);
    this.message = `Assigned table ${number}.`;
  }

  tableLabel(table: RoomTable): string {
    return table.label ?? String(table.number);
  }

  private labelInUse(room: Room, label: string, except?: RoomTable): boolean {
    return (
      room.tables?.some((table) => table !== except && this.tableLabel(table) === label) ?? false
    );
  }

  renameTable(room: Room, table: RoomTable, value: string): void {
    const label = value.trim();
    if (!label || this.labelInUse(room, label, table)) {
      this.message = 'Enter a non-empty table label that is unique within this room.';
      return;
    }
    table.label = label;
    this.editingTable = undefined;
    this.tableNumber = this.nextTableNumber(room);
    this.message = `Renamed table to ${label}.`;
  }

  removeTable(room: Room, table: RoomTable): void {
    room.tables = room.tables?.filter((item) => item !== table);
    this.refreshAssignedEdges();
    this.tableNumber = this.nextTableNumber(room);
    this.message = `Removed assignment for table ${this.tableLabel(table)}.`;
  }

  setLayerVisibility(layer: FloorLayer, visible: boolean): void {
    layer.visible = visible;
    if (!visible && this.mode === 'tables' && this.edgeLayerId === layer.id) {
      void this.loadEdges('');
    }
  }

  ngOnInit(): void {
    const room = this.savedRoom();
    if (room) {
      this.openFloorPlan(room);
    }
    this.campusService
      .query()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (campuses) => {
          this.campuses.set(campuses);
          this.campusPrompt.set(campuses.length ? 'Select a campus' : 'No campuses configured');
        },
        error: () => this.campusPrompt.set('Unable to load campuses'),
      });
  }

  private openFloorPlan(room: SavedRoomLayout): void {
    this.loading.set(true);
    this.message = 'Loading saved floor plan…';
    this.previewService
      .openFloorPlan(room)
      .pipe(
        switchMap(async (plan) => {
          const layers = await Promise.all(
            plan.layers.map(async ({blob, ...layer}) => {
              const file = new File([blob], layer.name, {type: blob.type});
              return {...layer, file, source: await this.readDataUrl(file)};
            }),
          );
          return {plan, layers};
        }),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({plan, layers}) => {
          this.floor = {...plan, layers};
          this.loadAvailableRooms(plan.campusId);
          this.rememberRooms(plan.rooms);
          this.planId = plan.id;
          this.revision.set(plan.revision);
          this.savedLayerIds = new Set(layers.map((layer) => layer.id));
          this.selectedLayerId = layers[0]?.id ?? '';
          const selected = plan.rooms.find((item) => item.id === plan.selectedRoomId);
          if (selected) {
            this.viewRoom(selected);
          }
        },
        error: (err) => {
          this.loadFailed.set(true);
          this.message =
            err.error?.error ?? 'Unable to open the saved floor plan. Select its pencil to retry.';
        },
      });
  }

  readonly availableRooms = signal<AvailableRoom[]>([]);
  readonly roomLookupError = signal('');
  private roomLookup?: Subscription;
  readonly assignments: Map<string, AvailableRoom> = new Map();

  private loadAvailableRooms(campusId: number): void {
    this.roomLookup?.unsubscribe();
    this.availableRooms.set([]);
    this.roomLookupError.set('');
    this.assignments.clear();
    this.roomLookup = this.previewService
      .listAvailableRooms(campusId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rooms) => this.availableRooms.set(rooms),
        error: () => this.roomLookupError.set('Unable to load registered rooms for assignment.'),
      });
  }

  get floorChoices(): AvailableRoom[] {
    return this.availableRooms().filter(
      (item) =>
        item.building === this.floor.building.trim() && item.level === this.floor.level.trim(),
    );
  }

  assignment(room: Room): AvailableRoom | undefined {
    const target = this.assignments.get(room.id);
    return target && this.floorChoices.includes(target) ? target : undefined;
  }

  selectCampus(id: number): void {
    const campus = this.campuses().find((item) => item.id === id);
    if (!campus || id === this.floor.campusId) {
      return;
    }

    this.buildingLookup?.unsubscribe();
    if (this.floor.campusId != null) {
      this.selectBuilding('', true);
    }
    this.buildings.set([]);
    this.floor.campusId = campus.id;
    this.loadAvailableRooms(id);
    this.floor.campus = campus.name;
    this.buildingLookupMessage.set('Loading saved buildings…');
    this.buildingLookup = this.previewService
      .listBuildings(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (buildings) => {
          this.buildings.set(buildings);
          const saved = this.selectedBuilding;
          if (saved) {
            this.floor.fullName ??= saved.full_name;
            this.floor.addressLine1 ??= saved.address_line1 ?? undefined;
            this.floor.addressLine2 ??= saved.address_line2 ?? undefined;
          }
          this.buildingLookupMessage.set('');
        },
        error: () =>
          this.buildingLookupMessage.set('Unable to load saved buildings. Enter a code manually.'),
      });
  }

  get selectedBuilding(): CampusBuilding | undefined {
    return this.buildings().find((building) => building.code === this.floor.building);
  }

  get additionalLevels(): string[] {
    const saved = this.selectedBuilding?.floors ?? [];
    return this.importedLevels.filter((code) => !saved.some((floor) => floor.code === code));
  }

  get listedLevel(): string | undefined {
    const {level} = this.floor;
    return this.importedLevels.includes(level) ||
      this.selectedBuilding?.floors.some((floor) => floor.code === level)
      ? level
      : undefined;
  }

  selectBuilding(code: string, resetDetails = false): void {
    const replaceDetails =
      resetDetails || !!this.selectedBuilding || this.importedBuildingCode === this.floor.building;
    this.infoRequest++;
    this.infoMessage.set('');
    this.floor.building = code;
    const saved = this.selectedBuilding;
    if (saved || replaceDetails) {
      this.floor.fullName = saved?.full_name;
      this.floor.addressLine1 = saved?.address_line1 ?? undefined;
      this.floor.addressLine2 = saved?.address_line2 ?? undefined;
      this.floor.level = '';
    }
    this.importedLevels = [];
    this.importedBuildingCode = undefined;
  }

  async uploadBuildingInfo(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    const request = ++this.infoRequest;
    try {
      const content = await file.text();
      if (request !== this.infoRequest) {
        return;
      }
      const fields: Map<string, string> = new Map();
      for (const line of content.split(/\r?\n/)) {
        const separator = line.indexOf(':');
        if (separator >= 0) {
          fields.set(
            line.slice(0, separator).trim().toLowerCase(),
            line.slice(separator + 1).trim(),
          );
        }
      }
      const code = fields.get('building code');
      if (!code) {
        this.infoMessage.set('The file needs a Building code field.');
        return;
      }
      if (code !== this.floor.building) {
        this.selectBuilding(code, !!this.floor.building);
      }
      this.importedBuildingCode = code;
      this.floor.fullName = fields.get('full name') || this.floor.fullName;
      this.floor.addressLine1 = fields.get('address 1') || this.floor.addressLine1;
      this.floor.addressLine2 = fields.get('address 2') || this.floor.addressLine2;
      const levels = (fields.get('floors') ?? '')
        .split(',')
        .map((level) => level.trim())
        .filter(Boolean);
      this.importedLevels = [...new Set(levels)];
      if (!this.floor.level && this.importedLevels.length === 1) {
        this.floor.level = this.importedLevels[0];
      }
      this.infoMessage.set(`Loaded building ${code} from ${file.name}.`);
    } catch {
      if (request === this.infoRequest) {
        this.infoMessage.set('Unable to read the building information file.');
      }
    }
  }

  ngAfterViewInit(): void {
    if (!this.savedRoom()) {
      requestAnimationFrame(() => this.fitFloor());
    }
  }

  get canSave(): boolean {
    const {campusId, building, level, layers, rooms} = this.floor;
    return (
      campusId != null &&
      !!building.trim() &&
      !!level.trim() &&
      layers.some((layer) => this.isSvgLayer(layer)) &&
      rooms.length > 0 &&
      rooms.every((room) => new Set(room.points.map(({x, y}) => `${x},${y}`)).size >= 3)
    );
  }

  saveFloorPlan(): void {
    const {campusId, building, level, fullName, addressLine1, addressLine2, layers, rooms} =
      this.floor;
    if (!this.canSave || this.saving() || campusId == null) {
      return;
    }

    const revision = this.revision();
    const data = new FormData();
    const layerIds = new Set(layers.map((layer) => layer.id));
    const planLayers = layers.map(
      ({id, name, file, width, height, rotation, scale, offsetX, offsetY, opacity, visible}) => {
        if (!this.savedLayerIds.has(id)) {
          data.append(`uploads[${id}]`, file);
        }
        return {id, name, width, height, rotation, scale, offsetX, offsetY, opacity, visible};
      },
    );
    data.append(
      'plan',
      JSON.stringify({
        id: this.planId,
        revision,
        building,
        level,
        fullName,
        addressLine1,
        addressLine2,
        layers: planLayers,
        rooms: rooms.map((room) => {
          const target = this.assignment(room);
          return target ? {...room, name: target.room_code, target_room_id: target.id} : room;
        }),
      }),
    );

    this.saving.set(true);
    this.previewService
      .saveFloorPlan(campusId, data)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (response) => {
          this.revision.set(response.revision);
          for (const room of rooms) {
            room.name = this.assignment(room)?.room_code ?? room.name;
          }
          this.loadAvailableRooms(campusId);
          this.rememberRooms(rooms);
          this.savedLayerIds = layerIds;
          this.message = revision ? 'Layout updated.' : 'Floor plan saved.';
          this.planSaved.emit();
        },
        error: (err) => {
          this.message =
            (typeof err === 'string' ? err : err.error?.error) ??
            'Unable to save the floor plan. Your edits are still here.';
        },
      });
  }

  async uploadLayers(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.length) {
      this.showFloor();
    }
    for (const file of files) {
      try {
        const svg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
        if (!svg && !file.type.startsWith('image/')) {
          throw new Error(`${file.name} is not an image or SVG.`);
        }
        const source = await this.readDataUrl(
          svg ? file.slice(0, file.size, 'image/svg+xml') : file,
        );
        const aspect = svg ? this.svgAspect(await file.text()) : await this.imageAspect(source);
        const width = Math.min(FLOOR_WIDTH, FLOOR_HEIGHT * aspect);
        const layer: FloorLayer = {
          id: crypto.randomUUID(),
          name: file.name,
          source,
          file,
          width,
          height: width / aspect,
          rotation: 0,
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          opacity: 1,
          visible: true,
        };
        this.floor.layers.push(layer);
        this.selectedLayerId = layer.id;
        this.message = `Added ${file.name} to the floor.`;
      } catch (error) {
        this.message = error instanceof Error ? error.message : `Could not load ${file.name}.`;
      } finally {
        this.changeDetector.markForCheck();
      }
    }
  }

  private readDataUrl(file: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read the floor drawing.'));
      reader.readAsDataURL(file);
    });
  }

  private svgAspect(text: string): number {
    const document = new DOMParser().parseFromString(text, 'image/svg+xml');
    const root = document.documentElement;
    if (root.localName !== 'svg' || document.querySelector('parsererror')) {
      throw new Error('The SVG is invalid.');
    }
    const viewBox = (root.getAttribute('viewBox') ?? '')
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    const width =
      viewBox.length === 4 ? viewBox[2] : Number.parseFloat(root.getAttribute('width') ?? '');
    const height =
      viewBox.length === 4 ? viewBox[3] : Number.parseFloat(root.getAttribute('height') ?? '');
    if (!(width > 0 && height > 0)) {
      throw new Error('The SVG needs a viewBox or numeric dimensions.');
    }
    return width / height;
  }

  private imageAspect(source: string): Promise<number> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image.naturalWidth / image.naturalHeight);
      image.onerror = () => reject(new Error('The image could not be decoded.'));
      image.src = source;
    });
  }

  layerTransform(layer: FloorLayer): string {
    return `translate(${FLOOR_WIDTH / 2 + layer.offsetX} ${FLOOR_HEIGHT / 2 + layer.offsetY}) rotate(${layer.rotation}) scale(${layer.scale})`;
  }

  rotateLayer(layer: FloorLayer, degrees: number): void {
    layer.rotation = (((layer.rotation + degrees) % 360) + 360) % 360;
    this.message = `Rotated ${layer.name} to ${layer.rotation}°.`;
  }

  removeLayer(layer: FloorLayer): void {
    this.floor.layers = this.floor.layers.filter((item) => item.id !== layer.id);
    for (const room of this.floor.rooms) {
      if (room.tables) {
        room.tables = room.tables.filter((table) => table.layerId !== layer.id);
      }
    }
    if (this.edgeLayerId === layer.id) {
      void this.loadEdges('');
    }
    this.selectedLayerId = this.floor.layers[0]?.id ?? '';
    this.message = `Removed ${layer.name}.`;
  }

  moveLayer(layer: FloorLayer, direction: number): void {
    const index = this.floor.layers.indexOf(layer);
    const next = index + direction;
    if (next < 0 || next >= this.floor.layers.length) {
      return;
    }
    this.floor.layers.splice(index, 1);
    this.floor.layers.splice(next, 0, layer);
    this.message = 'Changed layer order.';
  }

  startOutline(mode: 'polygon' | 'rectangle'): void {
    this.mode = mode;
    this.draftPoints = [];
    this.draftRectangle = null;
    this.draftName = `Room ${this.floor.rooms.length + 1}`;
    this.message =
      mode === 'polygon'
        ? 'Click around the room. Click the first point again or press Finish room.'
        : 'Drag across a room to make a rectangular crop.';
  }

  finishPolygon(): void {
    if (this.draftPoints.length < 3) {
      this.message = 'Add at least three points to outline a room.';
      return;
    }
    this.createRoom(this.draftPoints);
  }

  undoDraftPoint(): void {
    this.draftPoints = this.draftPoints.slice(0, -1);
  }

  cancelDraft(): void {
    this.draftPoints = [];
    this.draftRectangle = null;
    this.mode = 'pan';
    this.message = 'Room outline cancelled.';
  }

  private createRoom(points: Point[]): void {
    const room: Room = {
      id: crypto.randomUUID(),
      name: this.draftName.trim() || `Room ${this.floor.rooms.length + 1}`,
      points: points.map((point) => ({x: point.x, y: point.y})),
    };
    this.floor.rooms.push(room);
    this.selectedRoomId = room.id;
    this.draftPoints = [];
    this.draftRectangle = null;
    this.mode = 'edit';
    this.message = `Created ${room.name}. Drag its handles to refine the crop.`;
  }

  editRoom(room: Room): void {
    this.selectedRoomId = room.id;
    this.mode = 'edit';
    this.fitRoom(room);
    this.message = `Editing ${room.name}. Drag points, click an edge to add one, or Alt-click a point to remove it.`;
  }

  viewRoom(room: Room): void {
    this.selectedRoomId = room.id;
    this.mode = 'view';
    this.fitRoom(room);
    this.message = `Viewing ${room.name}. Only map content inside its boundary is shown.`;
  }

  showFloor(): void {
    this.mode = 'pan';
    this.fitFloor();
    this.message = 'Showing the whole floor. Drag to pan and scroll to zoom.';
  }

  private rememberRooms(rooms: Room[]): void {
    this.savedRoomNames.clear();
    for (const room of rooms) {
      this.savedRoomNames.set(room.id, room.name);
    }
  }

  confirmDeleteLayout(): void {
    const id = this.selectedRoomId;
    const name = this.savedRoomNames.get(id);
    const revision = this.revision();
    const {campusId, building, level} = this.floor;
    if (!name || !revision || campusId == null || this.saving()) {
      return;
    }

    const last = this.savedRoomNames.size === 1;
    this.confirmation.show(
      'Delete room layout',
      `Delete the saved mask and tables for ${building} / ${level} / ${name}? ${last ? 'This is the last saved room on the plan. Its floor layers and any unsaved edits will also be discarded. ' : ''}The room and its tutorial assignments will stay registered.`,
      () => {
        this.saving.set(true);
        this.previewService
          .deleteFloorRoom(campusId, id, {building, level, plan_id: this.planId, revision})
          .pipe(
            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.saving.set(false)),
          )
          .subscribe({
            next: (response) => {
              if (!response.revision) {
                this.lastLayoutDeleted.emit();
                return;
              }
              this.revision.set(response.revision);
              this.savedRoomNames.delete(id);
              this.floor.rooms = this.floor.rooms.filter((room) => room.id !== id);
              this.selectedRoomId = '';
              this.showFloor();
              this.message = `Deleted the saved layout for ${name}.`;
              this.planSaved.emit();
            },
            error: (err) => {
              this.message = err.error?.error ?? 'Unable to delete room layout.';
            },
          });
      },
      undefined,
      'Delete layout',
    );
  }

  clearRoom(room: Room): void {
    this.floor.rooms = this.floor.rooms.filter((item) => item.id !== room.id);
    if (this.selectedRoomId === room.id) {
      this.selectedRoomId = '';
      this.mode = 'pan';
    }
    this.message = `Cleared ${room.name} from this draft.`;
  }

  pointsString(points: Point[]): string {
    return points.map((point) => `${point.x},${point.y}`).join(' ');
  }

  rectanglePoints(): Point[] {
    if (!this.draftRectangle) {
      return [];
    }
    const {start, end} = this.draftRectangle;
    return [
      {x: start.x, y: start.y},
      {x: end.x, y: start.y},
      {x: end.x, y: end.y},
      {x: start.x, y: end.y},
    ];
  }

  private worldPoint(event: PointerEvent): Point {
    const bounds = this.viewport.nativeElement.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left - this.panX) / this.zoom,
      y: (event.clientY - bounds.top - this.panY) / this.zoom,
    };
  }

  onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 && event.button !== 1) {
      return;
    }
    if (this.mode === 'polygon' && event.button === 0 && !event.altKey) {
      const point = this.worldPoint(event);
      const first = this.draftPoints[0];
      if (
        first &&
        this.draftPoints.length >= 3 &&
        Math.hypot(point.x - first.x, point.y - first.y) < 12 / this.zoom
      ) {
        this.finishPolygon();
      } else {
        this.draftPoints = [...this.draftPoints, point];
      }
      return;
    }
    if (this.mode === 'rectangle' && event.button === 0 && !event.altKey) {
      const point = this.worldPoint(event);
      this.draftRectangle = {start: point, end: point};
      this.viewport.nativeElement.setPointerCapture(event.pointerId);
      return;
    }
    this.panDrag = {pointerId: event.pointerId, x: event.clientX, y: event.clientY};
    this.viewport.nativeElement.setPointerCapture(event.pointerId);
  }

  onPointerMove(event: PointerEvent): void {
    if (this.vertexDrag?.pointerId === event.pointerId) {
      const room = this.selectedRoom;
      if (room) {
        room.points[this.vertexDrag.index] = this.worldPoint(event);
      }
      return;
    }
    if (this.draftRectangle) {
      this.draftRectangle.end = this.worldPoint(event);
      return;
    }
    if (this.panDrag?.pointerId === event.pointerId) {
      this.panX += event.clientX - this.panDrag.x;
      this.panY += event.clientY - this.panDrag.y;
      this.panDrag.x = event.clientX;
      this.panDrag.y = event.clientY;
    }
  }

  onPointerUp(event: PointerEvent): void {
    if (this.vertexDrag?.pointerId === event.pointerId) {
      this.vertexDrag = null;
      this.message = 'Room boundary updated.';
    }
    if (this.draftRectangle) {
      const points = this.rectanglePoints();
      const width = Math.abs(points[1].x - points[0].x);
      const height = Math.abs(points[3].y - points[0].y);
      this.draftRectangle = null;
      if (width >= 8 / this.zoom && height >= 8 / this.zoom) {
        this.createRoom(points);
      }
    }
    this.panDrag = null;
  }

  onPointerCancel(): void {
    this.vertexDrag = null;
    this.panDrag = null;
    this.draftRectangle = null;
  }

  startVertexDrag(index: number, event: PointerEvent): void {
    if (event.button !== 0 || !this.selectedRoom) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (event.altKey && this.selectedRoom.points.length > 3) {
      this.selectedRoom.points.splice(index, 1);
      this.message = 'Removed a boundary point.';
      return;
    }
    this.vertexDrag = {pointerId: event.pointerId, index};
    (event.currentTarget as SVGCircleElement).setPointerCapture(event.pointerId);
  }

  insertVertex(index: number, event: PointerEvent): void {
    if (event.button !== 0 || !this.selectedRoom) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.selectedRoom.points.splice(index + 1, 0, this.worldPoint(event));
    this.message = 'Added a boundary point. Drag it to refine the mask.';
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
    const bounds = this.viewport.nativeElement.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const delta =
      event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1);
    const factor = Math.max(0.84, Math.min(1.16, Math.exp(-delta * 0.0009)));
    this.zoomAt(factor, x, y);
  }

  zoomBy(factor: number): void {
    const bounds = this.viewport.nativeElement.getBoundingClientRect();
    this.zoomAt(factor, bounds.width / 2, bounds.height / 2);
  }

  private zoomAt(factor: number, x: number, y: number): void {
    const next = Math.max(0.1, Math.min(MAX_ZOOM, this.zoom * factor));
    const worldX = (x - this.panX) / this.zoom;
    const worldY = (y - this.panY) / this.zoom;
    this.zoom = next;
    this.panX = x - worldX * next;
    this.panY = y - worldY * next;
  }

  fitFloor(): void {
    this.fitBounds(0, 0, FLOOR_WIDTH, FLOOR_HEIGHT);
  }

  fitRoom(room: Room): void {
    const xs = room.points.map((point) => point.x);
    const ys = room.points.map((point) => point.y);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const width = Math.max(...xs) - left;
    const height = Math.max(...ys) - top;
    this.fitBounds(left - width * 0.15, top - height * 0.15, width * 1.3, height * 1.3);
  }

  private fitBounds(x: number, y: number, width: number, height: number): void {
    if (!this.viewport) {
      return;
    }
    const bounds = this.viewport.nativeElement.getBoundingClientRect();
    this.zoom = Math.max(
      0.1,
      Math.min(
        MAX_ZOOM,
        Math.min(
          (bounds.width - 48) / Math.max(width, 1),
          (bounds.height - 48) / Math.max(height, 1),
        ),
      ),
    );
    this.panX = bounds.width / 2 - (x + width / 2) * this.zoom;
    this.panY = bounds.height / 2 - (y + height / 2) * this.zoom;
  }
}
