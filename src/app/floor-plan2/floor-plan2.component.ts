import {CommonModule} from '@angular/common';
import {AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormsModule} from '@angular/forms';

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
}

interface FloorDraft {
  version: 1;
  building: string;
  level: string;
  layers: FloorLayer[];
  rooms: Room[];
}

type EditorMode = 'pan' | 'polygon' | 'rectangle' | 'edit' | 'view';

const STORAGE_KEY = 'ontrack.floor-plan2.000940.LG.v1';
const FLOOR_WIDTH = 1200;
const FLOOR_HEIGHT = (FLOOR_WIDTH * 59.3886880060309) / 123.249190160073;
const MAX_ZOOM = 256;

function starterLayer(id: string, name: string, file: string): FloorLayer {
  return {
    id,
    name,
    source: `/assets/floor-plan2/${file}`,
    width: FLOOR_HEIGHT,
    height: FLOOR_WIDTH,
    rotation: 90,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    opacity: 1,
    visible: true,
  };
}

function starterFloor(): FloorDraft {
  return {
    version: 1,
    building: '000940',
    level: 'LG',
    layers: [
      starterLayer('floor-plan', 'Floor Plan', '000940LG_1.svg'),
      starterLayer('furniture', 'Furniture', '000940LG_2.svg'),
      starterLayer('floor-details', 'Floor details', '000940LG_5.svg'),
    ],
    rooms: [],
  };
}

@Component({
  selector: 'app-floor-plan2',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './floor-plan2.component.html',
})
export class FloorPlan2Component implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('viewport') viewport!: ElementRef<HTMLDivElement>;

  readonly floorWidth = FLOOR_WIDTH;
  readonly floorHeight = FLOOR_HEIGHT;
  floor: FloorDraft = starterFloor();
  mode: EditorMode = 'pan';
  selectedLayerId = 'floor-plan';
  selectedRoomId = '';
  draftName = 'Room 1';
  draftPoints: Point[] = [];
  draftRectangle: {start: Point; end: Point} | null = null;
  zoom = 1;
  panX = 0;
  panY = 0;
  message = 'Drag to pan. Scroll to zoom gently around the pointer.';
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
    return this.mode === 'view' ? this.selectedRoom : undefined;
  }

  ngOnInit(): void {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (this.isFloorDraft(parsed)) {
          this.floor = parsed;
          this.selectedLayerId = this.floor.layers[0]?.id ?? '';
          this.message = 'Restored your floor and rooms from this browser.';
        }
      }
    } catch {
      this.message = 'Saved floor data could not be loaded. The starter layers are shown.';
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
          room.points.every((point: Point) => Number.isFinite(point.x) && Number.isFinite(point.y)),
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
    for (const file of files) {
      try {
        const svg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
        if (!svg && !file.type.startsWith('image/')) {
          throw new Error(`${file.name} is not an image or SVG.`);
        }
        const source = await this.readDataUrl(file);
        const aspect = svg ? this.svgAspect(await file.text()) : await this.imageAspect(source);
        const rotatedAspect = 1 / aspect;
        const rotatedWidth = Math.min(FLOOR_WIDTH, FLOOR_HEIGHT * rotatedAspect);
        const rotatedHeight = rotatedWidth / rotatedAspect;
        const layer: FloorLayer = {
          id: crypto.randomUUID(),
          name: file.name,
          source,
          width: rotatedHeight,
          height: rotatedWidth,
          rotation: 90,
          scale: 1,
          offsetX: 0,
          offsetY: 0,
          opacity: 1,
          visible: true,
        };
        this.floor.layers.push(layer);
        if (!this.save(`Added ${file.name}. It is rotated 90° right.`)) {
          this.floor.layers.pop();
          break;
        }
        this.selectedLayerId = layer.id;
      } catch (error) {
        this.message = error instanceof Error ? error.message : `Could not load ${file.name}.`;
      }
    }
  }

  private readDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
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
