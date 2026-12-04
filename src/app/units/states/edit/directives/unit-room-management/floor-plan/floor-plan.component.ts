import {CommonModule} from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {FormsModule} from '@angular/forms';
import {Campus, CampusService} from 'src/app/api/models/doubtfire-model';
import {importSvgShapes, SvgLayer} from './floor-plan-svg-import';

interface Point {
  x: number;
  y: number;
}

interface FloorLayer {
  id: string;
  name: string;
  source: string;
  width: number;
  height: number;
  rotation: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  opacity: number;
  visible: boolean;
}

interface Room {
  id: string;
  name: string;
  points: Point[];
  tables?: RoomTable[];
}

interface RoomTable {
  number: number;
  label?: string;
  layerId: string;
  // Indices in the immutable SVG source's imported shape order.
  edges: number[];
  anchor: Point;
}

interface FloorDraft {
  version: 1;
  campus?: string;
  campusId?: number;
  building: string;
  level: string;
  layers: FloorLayer[];
  rooms: Room[];
}

type EditorMode = 'pan' | 'polygon' | 'rectangle' | 'edit' | 'view' | 'tables';

const STORAGE_KEY = 'ontrack.floor-plan.v1';
const LEGACY_STORAGE_KEY = 'ontrack.floor-plan2.000940.LG.v1';
const FLOOR_WIDTH = 1200;
const FLOOR_HEIGHT = (FLOOR_WIDTH * 59.3886880060309) / 123.249190160073;
const MAX_ZOOM = 256;

@Component({
  selector: 'app-floor-plan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './floor-plan.component.html',
})
export class FloorPlanComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('viewport') viewport!: ElementRef<HTMLDivElement>;
  @ViewChild('selectionOutline') selectionOutline?: ElementRef<SVGGElement>;
  @ViewChild('edgeLayerGroup') edgeLayerGroup?: ElementRef<SVGGElement>;

  edgeLayerId = '';
  readonly edgeDrawing = signal<SvgLayer | null>(null);
  readonly edgeStatus = signal('');
  selectedEdges = new Set<number>();
  assignedEdges = new Set<number>();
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
  floor: FloorDraft = {version: 1, campus: '', building: '', level: '', layers: [], rooms: []};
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
  private saveTimer: ReturnType<typeof setTimeout> | null = null;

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
    return (
      layer.source.startsWith('data:image/svg+xml') ||
      /\.svg$/i.test(layer.name) ||
      /\.svg$/i.test(layer.source)
    );
  }

  startTables(room: Room): void {
    this.editingTable = undefined;
    this.viewRoom(room);
    this.mode = 'tables';
    this.tableNumber = this.nextTableNumber(room);
    const layers = this.floor.layers.filter((layer) => layer.visible && this.isSvgLayer(layer));
    void this.loadEdges((layers.find((layer) => layer.id === 'furniture') ?? layers[0])?.id ?? '');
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
      if (!response.ok) throw new Error();
      const drawing = importSvgShapes(await response.text());
      if (request !== this.edgeRequest) return;
      this.edgeDrawing.set(drawing);
      this.edgeStatus.set(drawing.shapes.length ? '' : 'This SVG contains no selectable edges.');
    } catch {
      if (request === this.edgeRequest) this.edgeStatus.set('Could not read the edges in this SVG layer.');
    }
  }

  toggleEdge(index: number, event: PointerEvent): void {
    if (event.button !== 0 || event.altKey) return;
    event.stopPropagation();
    if (this.assignedEdges.has(index)) return;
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
    while (this.labelInUse(room, String(number))) number++;
    return number;
  }

  assignTable(): void {
    const room = this.selectedRoom;
    const number = this.tableNumber;
    const outline = this.selectionOutline?.nativeElement;
    const layerMatrix = this.edgeLayerGroup?.nativeElement.getScreenCTM();
    const outlineMatrix = outline?.getScreenCTM();
    if (!room || !outline || !layerMatrix || !outlineMatrix || !this.selectedEdges.size) return;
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
    const table = {number, layerId: this.edgeLayerId, edges: [...this.selectedEdges], anchor: {x, y}};
    (room.tables ??= []).push(table);
    this.selectedEdges.clear();
    this.refreshAssignedEdges();
    this.tableNumber = this.nextTableNumber(room);
    this.save(`Assigned table ${number}.`);
  }

  tableLabel(table: RoomTable): string {
    return table.label ?? String(table.number);
  }

  private labelInUse(room: Room, label: string, except?: RoomTable): boolean {
    return room.tables?.some((table) => table !== except && this.tableLabel(table) === label) ?? false;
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
    this.save(`Renamed table to ${label}.`);
  }

  removeTable(room: Room, table: RoomTable): void {
    room.tables = room.tables?.filter((item) => item !== table);
    this.refreshAssignedEdges();
    this.tableNumber = this.nextTableNumber(room);
    this.save(`Removed assignment for table ${this.tableLabel(table)}.`);
  }

  setLayerVisibility(layer: FloorLayer, visible: boolean): void {
    layer.visible = visible;
    if (!visible && this.mode === 'tables' && this.edgeLayerId === layer.id) {
      void this.loadEdges('');
    }
    this.scheduleSave();
  }

  ngOnInit(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (this.isFloorDraft(parsed)) {
          this.floor = {...parsed, campus: parsed.campus ?? ''};
          for (const layer of this.floor.layers) {
            if (layer.source.startsWith('/assets/floor-plan2/')) {
              layer.source = layer.source.replace('/assets/floor-plan2/', '/assets/floor-plan/');
            }
          }
          this.selectedLayerId = this.floor.layers[0]?.id ?? '';
          this.message = 'Restored your floor and rooms from this browser.';
        }
      }
    } catch {
      this.message = 'Saved floor data could not be loaded.';
    }
    this.campusService.query().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (campuses) => {
        this.campuses.set(campuses);
        const savedCampus = this.floor.campusId === undefined
          ? campuses.find((campus) => campus.name === this.floor.campus)
          : campuses.find((campus) => campus.id === this.floor.campusId);
        if (savedCampus) {
          this.floor.campusId = savedCampus.id;
          this.floor.campus = savedCampus.name;
        } else {
          this.floor.campusId = undefined;
        }
        this.campusPrompt.set(campuses.length ? 'Select a campus' : 'No campuses configured');
      },
      error: () => this.campusPrompt.set('Unable to load campuses'),
    });
  }

  selectCampus(id: number): void {
    const campus = this.campuses().find((item) => item.id === id);
    if (campus) {
      this.floor.campusId = campus.id;
      this.floor.campus = campus.name;
      this.scheduleSave();
    }
  }

  ngAfterViewInit(): void {
    requestAnimationFrame(() => this.fitFloor());
  }

  ngOnDestroy(): void {
    if (this.saveTimer) {
      this.save();
    }
  }

  private isFloorDraft(value: unknown): value is FloorDraft {
    if (!value || typeof value !== 'object') {
      return false;
    }
    const draft = value as Partial<FloorDraft>;
    return (
      draft.version === 1 &&
      (draft.campus === undefined || typeof draft.campus === 'string') &&
      (draft.campusId === undefined || Number.isSafeInteger(draft.campusId)) &&
      typeof draft.building === 'string' &&
      typeof draft.level === 'string' &&
      Array.isArray(draft.layers) &&
      Array.isArray(draft.rooms) &&
      draft.layers.every(
        (layer) =>
          typeof layer.id === 'string' &&
          typeof layer.name === 'string' &&
          typeof layer.source === 'string' &&
          Number.isFinite(layer.width) &&
          Number.isFinite(layer.height) &&
          Number.isFinite(layer.rotation) &&
          Number.isFinite(layer.scale) &&
          Number.isFinite(layer.offsetX) &&
          Number.isFinite(layer.offsetY) &&
          Number.isFinite(layer.opacity) &&
          typeof layer.visible === 'boolean',
      ) &&
      draft.rooms.every(
        (room) =>
          typeof room.id === 'string' &&
          typeof room.name === 'string' &&
          Array.isArray(room.points) &&
          room.points.every((point: Point) => Number.isFinite(point.x) && Number.isFinite(point.y)) &&
          (room.tables === undefined || (Array.isArray(room.tables) && room.tables.every((table: RoomTable) =>
            Number.isSafeInteger(table.number) && table.number > 0 && typeof table.layerId === 'string' &&
            (table.label === undefined || (typeof table.label === 'string' && table.label.trim().length > 0)) &&
            Number.isFinite(table.anchor?.x) && Number.isFinite(table.anchor?.y) &&
            Array.isArray(table.edges) && table.edges.length > 0 &&
            table.edges.every((index) => Number.isSafeInteger(index) && index >= 0)))),
      )
    );
  }

  save(message = 'Saved to this browser.'): boolean {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.floor));
      this.message = message;
      return true;
    } catch {
      this.message =
        'Browser storage is full. Remove a large uploaded layer or download the floor data before leaving.';
      return false;
    }
  }

  scheduleSave(): void {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.saveTimer = setTimeout(() => this.save(), 500);
  }

  downloadJson(): void {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(this.floor, null, 2)], {type: 'application/json'}),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.floor.building}-${this.floor.level}-rooms.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async uploadLayers(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    if (files.length) this.showFloor();
    for (const file of files) {
      try {
        const svg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
        if (!svg && !file.type.startsWith('image/')) {
          throw new Error(`${file.name} is not an image or SVG.`);
        }
        const source = await this.readDataUrl(svg ? file.slice(0, file.size, 'image/svg+xml') : file);
        const aspect = svg ? this.svgAspect(await file.text()) : await this.imageAspect(source);
        const width = Math.min(FLOOR_WIDTH, FLOOR_HEIGHT * aspect);
        const layer: FloorLayer = {
          id: crypto.randomUUID(),
          name: file.name,
          source,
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
        this.save(`Added ${file.name} to the floor.`);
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
    this.save(`Rotated ${layer.name} to ${layer.rotation}°.`);
  }

  removeLayer(layer: FloorLayer): void {
    this.floor.layers = this.floor.layers.filter((item) => item.id !== layer.id);
    for (const room of this.floor.rooms) {
      if (room.tables) room.tables = room.tables.filter((table) => table.layerId !== layer.id);
    }
    if (this.edgeLayerId === layer.id) void this.loadEdges('');
    this.selectedLayerId = this.floor.layers[0]?.id ?? '';
    this.save(`Removed ${layer.name}.`);
  }

  moveLayer(layer: FloorLayer, direction: number): void {
    const index = this.floor.layers.indexOf(layer);
    const next = index + direction;
    if (next < 0 || next >= this.floor.layers.length) {
      return;
    }
    this.floor.layers.splice(index, 1);
    this.floor.layers.splice(next, 0, layer);
    this.save('Changed layer order.');
  }

  startPolygon(): void {
    this.mode = 'polygon';
    this.draftPoints = [];
    this.draftRectangle = null;
    this.draftName = `Room ${this.floor.rooms.length + 1}`;
    this.message = 'Click around the room. Click the first point again or press Finish room.';
  }

  startRectangle(): void {
    this.mode = 'rectangle';
    this.draftPoints = [];
    this.draftRectangle = null;
    this.draftName = `Room ${this.floor.rooms.length + 1}`;
    this.message = 'Drag across a room to make a rectangular crop.';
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
    this.save(`Created ${room.name}. Drag its handles to refine the crop.`);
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

  deleteRoom(room: Room): void {
    this.floor.rooms = this.floor.rooms.filter((item) => item.id !== room.id);
    if (this.selectedRoomId === room.id) {
      this.selectedRoomId = '';
      this.mode = 'pan';
    }
    this.save(`Deleted ${room.name}.`);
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
      this.save('Room boundary updated.');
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
      this.save('Removed a boundary point.');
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
    this.save('Added a boundary point. Drag it to refine the mask.');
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
