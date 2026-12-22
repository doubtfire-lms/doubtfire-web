import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {DEFAULT_ROOM_PLAN_ORIENTATION} from 'src/app/api/models/locations/room-plan-orientation';
import {FloorLayer, PlanPoint, RoomTable} from 'src/app/api/services/campus-locations.service';
import {
  PlanBounds,
  PlanImage,
  PLAN_SIZE as SIZE,
  measurePlanImage,
  paddedPlanFrame,
  planContentBounds,
  projectPlanFrame,
} from './plan-canvas-bounds';
import {
  OutlineMode,
  outlineLabelPosition,
  pointInRoomOutline,
  pointOnEdge,
  rectangleOutline,
  slideOutlineEdge,
  snapOutlinePoint,
} from './room-outline';

export type FloorLayerPreview = FloorLayer & PlanImage & {contentType?: string};

export interface FloorRoomOutline {
  id: number;
  label: string;
  points: PlanPoint[];
}

interface PlanViewSource {
  frame: PlanBounds;
  urls: string[];
}

type PointDrag = {start: PlanPoint; original: PlanPoint};
type PlanDrag =
  | {kind: 'pan'; start: PlanPoint; view: typeof FITTED_VIEW}
  | {kind: 'rectangle'; corner: PlanPoint}
  | ({kind: 'vertex'; index: number; position: PlanPoint | null} & PointDrag)
  | {kind: 'edge'; index: number; start: PlanPoint; endpoints: [PlanPoint, PlanPoint]}
  | ({kind: 'table'; id: number} & PointDrag);

let nextCanvasId = 0;
const FITTED_VIEW = {x: 0, y: 0, zoom: 1};
const DRAG_THRESHOLD = 4;
const WHEEL_ZOOM_IDLE_MS = 150;
const TABLE_ACTION_SIZE = 36;
const ROOM_OUTLINE_COLORS = ['#1d4ed8', '#047857', '#7e22ce', '#b45309', '#be185d', '#0e7490'];

@Component({
  selector: 'f-plan-canvas',
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  host: {
    '(window:keydown.shift)': 'onShiftChange(true)',
    '(window:keyup.shift)': 'onShiftChange(false)',
  },
  templateUrl: 'plan-canvas.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanCanvasComponent {
  private drag:
    | (PlanDrag & {
        pointerId: number;
        clientX: number;
        clientY: number;
      })
    | null = null;
  private ignorePointerClick = false;
  private wheelZoomTimeout?: ReturnType<typeof setTimeout>;
  private readonly wheelZooming = signal(false);
  private readonly canvas = viewChild.required<ElementRef<SVGSVGElement>>('canvas');
  private readonly viewportSize = signal({width: 0, height: 0});
  private readonly edgesByImage = signal<ReadonlyMap<string, PlanPoint[] | null>>(new Map());
  private readonly draggedTable = signal<Pick<RoomTable, 'id' | 'x' | 'y'> | null>(null);

  readonly images = input.required<PlanImage[]>();
  readonly imageFailed = output<string>();
  readonly panPreviews = input<ReadonlyMap<string, string>>(new Map());
  readonly highlightedImageUrl = input<string | null>(null);
  readonly leftInset = input(0);
  readonly mask = input<PlanPoint[]>([]);
  readonly roomOutlines = input<FloorRoomOutline[]>([]);
  readonly tables = input<RoomTable[]>([]);
  readonly markerColours = input<ReadonlyMap<number, string>>();
  readonly tablesMovable = input(false);
  readonly activeTable = input<number | null>(null);
  readonly orientation = input(DEFAULT_ROOM_PLAN_ORIENTATION);
  readonly mode = input<'preview' | 'tables' | OutlineMode>('preview');
  readonly placePoint = output<PlanPoint>();
  readonly selectRoom = output<number>();
  readonly selectTable = output<number | null>();
  readonly editTable = output<number>();
  readonly deleteTable = output<number>();
  readonly moveTable = output<Pick<RoomTable, 'id' | 'x' | 'y'>>();
  readonly closeOutline = output<void>();
  readonly drawRectangle = output<PlanPoint[]>();
  readonly changeOutline = output<PlanPoint[]>();
  readonly clipId = `room-outline-${nextCanvasId++}`;
  readonly layerHighlightId = `${this.clipId}-layer-highlight`;
  readonly panning = signal(false);
  readonly useArtworkPreviews = computed(() => this.panning() || this.wheelZooming());
  readonly draggedOutlinePart = signal<{kind: 'edge' | 'vertex'; index: number} | null>(null);
  readonly draggedTableId = computed(() => this.draggedTable()?.id);
  readonly visibleTables = computed(() => {
    const dragged = this.draggedTable();
    const tables = this.tables();
    return dragged
      ? tables.map((table) => (table.id === dragged.id ? {...table, ...dragged} : table))
      : tables;
  });
  private readonly imageUrls = computed(
    () => this.images().flatMap(({url}) => (url ? [url] : [])),
    {equal: (a, b) => a.length === b.length && a.every((url, index) => url === b[index])},
  );
  private readonly imageStatus = linkedSignal<string[], Map<string, boolean | undefined>>({
    source: this.imageUrls,
    computation: (urls, previous) => new Map(urls.map((url) => [url, previous?.value.get(url)])),
  });
  readonly loadingImages = computed(() =>
    Array.from(this.imageStatus().values()).some((loaded) => loaded === undefined),
  );
  readonly imagesFailed = computed(() => {
    const status = this.imageStatus();
    return status.size > 0 && Array.from(status.values()).every((loaded) => loaded === false);
  });
  // Capture the initial fit so outline and alignment edits keep the current view.
  private readonly fittedPlan = linkedSignal({
    source: this.imageUrls,
    computation: () => untracked(() => ({images: this.images(), mask: this.mask()})),
  });

  readonly keyboardPosition = signal<PlanPoint | null>(null);
  readonly maskShape = computed(() =>
    this.mask()
      .map(({x, y}) => `${x * SIZE},${y * SIZE}`)
      .join(' '),
  );
  readonly floorOutlineOverlays = computed(() =>
    this.roomOutlines().map(({id, label, points}) => {
      const {x, y} = outlineLabelPosition(points);
      return {
        id,
        label,
        color: ROOM_OUTLINE_COLORS[id % ROOM_OUTLINE_COLORS.length],
        x: x * SIZE,
        y: y * SIZE,
        shape: points.map((point) => `${point.x * SIZE},${point.y * SIZE}`).join(' '),
      };
    }),
  );
  readonly outlineLabelSize = computed(() => this.canvasDistance(13));
  readonly outlineLabelHalo = computed(() => this.canvasDistance(3));
  readonly cropped = computed(
    () => (this.mode() === 'preview' || this.mode() === 'tables') && this.mask().length >= 3,
  );
  private readonly rectangle = linkedSignal<
    ReturnType<typeof this.mode>,
    {start: PlanPoint; end: PlanPoint} | null
  >({source: this.mode, computation: () => null});
  readonly outlineShape = computed(() => {
    const rectangle = this.rectangle();
    const points = rectangle ? rectangleOutline(rectangle.start, rectangle.end) : this.mask();
    const outline = points.length && this.mode() !== 'outline' ? [...points, points[0]] : points;
    return outline.map(({x, y}) => `${x * SIZE},${y * SIZE}`).join(' ');
  });
  readonly outlineEdges = computed(() =>
    this.mask().map((start, index, points) => ({start, end: points[(index + 1) % points.length]})),
  );
  private readonly fittedBounds = computed(() => {
    const {images, mask} = this.fittedPlan();
    return planContentBounds(images, this.edgesByImage(), mask);
  });
  private readonly roomRotation = computed(() => {
    const angle = this.orientation().rotation % 360;
    const bounds = this.fittedBounds();
    const x = bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const radians = (angle * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    const rotate = (point: PlanPoint, sine: number): PlanPoint => {
      if (!angle) {
        return point;
      }
      const dx = point.x - x;
      const dy = point.y - y;
      return {x: x + cos * dx - sine * dy, y: y + sine * dx + cos * dy};
    };
    return {
      angle,
      x,
      y,
      project: (point: PlanPoint) => rotate(point, sin),
      unproject: (point: PlanPoint) => rotate(point, -sin),
    };
  });
  private readonly frame = computed(() => {
    const rotation = this.roomRotation();
    const {images, mask} = this.fittedPlan();
    const bounds = rotation.angle
      ? planContentBounds(images, this.edgesByImage(), mask, rotation.project)
      : this.fittedBounds();
    return paddedPlanFrame(bounds, this.viewportSize(), this.leftInset());
  });
  readonly viewBox = computed(() => {
    const {x, y, width, height} = this.frame();
    return `${x} ${y} ${width} ${height}`;
  });
  private readonly view = linkedSignal<PlanViewSource, typeof FITTED_VIEW>({
    source: () => ({
      frame: this.frame(),
      urls: this.imageUrls(),
    }),
    computation: ({frame, urls}, previous) => {
      if (!previous || previous.value === FITTED_VIEW || previous.source.urls !== urls) {
        return FITTED_VIEW;
      }
      const old = previous.source.frame;
      return {
        zoom: previous.value.zoom,
        x: previous.value.x + frame.x - old.x + (frame.width - old.width) / 2,
        y: previous.value.y + frame.y - old.y + (frame.height - old.height) / 2,
      };
    },
  });
  // Apply the saved scale around the fitted centre, independently of wheel zoom.
  private readonly orientedView = computed(() => {
    const {x, y, zoom} = this.view();
    const scale = this.orientation().scale;
    const frame = this.frame();
    return {
      x: x + (frame.x + frame.width / 2) * zoom * (1 - scale),
      y: y + (frame.y + frame.height / 2) * zoom * (1 - scale),
      zoom: zoom * scale,
    };
  });
  readonly viewTransform = computed(() => {
    const {x, y, zoom} = this.orientedView();
    const rotation = this.roomRotation();
    const transform = `translate(${x} ${y}) scale(${zoom})`;
    return rotation.angle
      ? `${transform} rotate(${rotation.angle} ${rotation.x} ${rotation.y})`
      : transform;
  });
  readonly tableLabelTransform = computed(() => {
    const {angle} = this.roomRotation();
    return angle ? `rotate(${-angle})` : null;
  });
  readonly canResetView = computed(() => {
    const fitted = this.fittedPlan();
    return (
      this.view() !== FITTED_VIEW ||
      fitted.images !== this.images() ||
      ((this.mode() === 'preview' || this.mode() === 'tables') && fitted.mask !== this.mask())
    );
  });
  readonly zoom = computed(() => this.view().zoom);
  private readonly visibleFrame = computed(() => {
    const frame = this.frame();
    const {x, y, zoom} = this.orientedView();
    return {
      x: (frame.x - x) / zoom,
      y: (frame.y - y) / zoom,
      width: frame.width / zoom,
      height: frame.height / zoom,
    };
  });
  private readonly layerBounds = computed(() => planContentBounds(this.images(), new Map(), []));
  readonly outlineHaze = computed(() => {
    const frame = this.visibleFrame();
    const viewport = this.viewportSize();
    const scale = Math.min(viewport.width / frame.width, viewport.height / frame.height);
    const width = scale ? viewport.width / scale : frame.width;
    const height = scale ? viewport.height / scale : frame.height;
    const x = frame.x + (frame.width - width) / 2;
    const y = frame.y + (frame.height - height) / 2;
    const visible = projectPlanFrame({x, y, width, height}, this.roomRotation().unproject);

    // Enclose the full viewport and layers, including any artwork beyond the fitted viewBox.
    const layers = this.layerBounds();
    const left = Math.min(visible.x, layers.x, 0);
    const top = Math.min(visible.y, layers.y, 0);
    const right = Math.max(visible.x + visible.width, layers.x + layers.width, SIZE);
    const bottom = Math.max(visible.y + visible.height, layers.y + layers.height, SIZE);
    return `M${left},${top} H${right} V${bottom} H${left} Z M${this.maskShape()} Z`;
  });
  readonly markerRadius = computed(
    () => (Math.min(this.frame().width, this.frame().height) * 0.026) / this.orientedView().zoom,
  );
  readonly tableActionSize = TABLE_ACTION_SIZE;
  readonly tableActions = computed(() => {
    const table = this.visibleTables().find(({id}) => id === this.activeTable());
    if (!table || !this.tablesMovable() || this.panning() || this.draggedTable()) {
      return null;
    }

    const {width, height} = this.viewportSize();
    const frame = this.visibleFrame();
    const scale = Math.min(width / frame.width, height / frame.height);
    const point = this.roomRotation().project({x: table.x * SIZE, y: table.y * SIZE});
    const x = (point.x - frame.x - frame.width / 2) * scale + width / 2;
    const y = (point.y - frame.y - frame.height / 2) * scale + height / 2;
    if (!scale || x < 0 || x > width || y < 0 || y > height) {
      return null;
    }

    const offset = this.markerRadius() * scale + 4;
    const left =
      x + offset + TABLE_ACTION_SIZE <= width ? x + offset : x - offset - TABLE_ACTION_SIZE;
    return {
      table,
      left: Math.max(0, left),
      top: Math.max(0, Math.min(y - TABLE_ACTION_SIZE, height - 2 * TABLE_ACTION_SIZE)),
    };
  });
  readonly outlinePointRadius = computed(() => this.canvasDistance(5));
  readonly outlineHitRadius = computed(() => this.canvasDistance(11));

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => clearTimeout(this.wheelZoomTimeout));
    afterNextRender(() => {
      if (typeof ResizeObserver === 'undefined') {
        return;
      }
      const observer = new ResizeObserver(([entry]) => {
        const {width, height} = entry.contentRect;
        this.viewportSize.set({width, height});
      });
      observer.observe(this.canvas().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });

    effect((onCleanup) => {
      const urls = this.imageUrls();
      let active = true;
      onCleanup(() => {
        active = false;
      });
      void Promise.all(urls.map(async (url) => [url, await measurePlanImage(url)] as const)).then(
        (results) => {
          if (active) {
            this.edgesByImage.set(new Map(results));
          }
        },
      );
    });
  }

  setImageLoaded(url: string, loaded: boolean): void {
    this.imageStatus.update((status) =>
      status.has(url) ? new Map(status).set(url, loaded) : status,
    );
    if (!loaded) {
      this.imageFailed.emit(url);
    }
  }

  imageTransform(image: PlanImage): string {
    return `translate(${SIZE / 2 + image.offset_x * SIZE}, ${SIZE / 2 + image.offset_y * SIZE}) rotate(${image.rotation}) scale(${image.scale}) translate(${-SIZE / 2}, ${-SIZE / 2})`;
  }

  private viewPoint(event: MouseEvent): PlanPoint | null {
    const inverse = this.canvas().nativeElement.getScreenCTM()?.inverse();
    if (!inverse) {
      return null;
    }
    return {
      x: inverse.a * event.clientX + inverse.c * event.clientY + inverse.e,
      y: inverse.b * event.clientX + inverse.d * event.clientY + inverse.f,
    };
  }

  private planPoint(point: PlanPoint): PlanPoint {
    const {x, y, zoom} = this.orientedView();
    return this.unrotatedPlanPoint({x: (point.x - x) / zoom, y: (point.y - y) / zoom});
  }

  private unrotatedPlanPoint(orientedPoint: PlanPoint): PlanPoint {
    const point = this.roomRotation().unproject(orientedPoint);
    return {x: point.x / SIZE, y: point.y / SIZE};
  }

  private canvasDistance(pixels: number): number {
    const viewport = this.viewportSize();
    const frame = this.visibleFrame();
    const scale = Math.min(viewport.width / frame.width, viewport.height / frame.height);
    return pixels / (scale || this.orientedView().zoom);
  }

  onWheel(event: WheelEvent): void {
    const point = this.viewPoint(event);
    if (!point || !event.deltaY) {
      return;
    }
    event.preventDefault();
    if (this.drag) {
      return;
    }
    let unit = 1;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
      unit = 16;
    } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
      unit = (event.currentTarget as SVGSVGElement).clientHeight;
    }
    const factor = Math.max(0.84, Math.min(1.16, Math.exp(-event.deltaY * unit * 0.0009)));
    const zoomed = this.zoomAt(point, factor);
    if (this.panPreviews().size && (zoomed || this.wheelZooming())) {
      this.wheelZooming.set(true);
      clearTimeout(this.wheelZoomTimeout);
      this.wheelZoomTimeout = setTimeout(() => this.finishWheelZoom(), WHEEL_ZOOM_IDLE_MS);
    }
  }

  private finishWheelZoom(): void {
    clearTimeout(this.wheelZoomTimeout);
    this.wheelZoomTimeout = undefined;
    this.wheelZooming.set(false);
  }

  onPointerDown(event: PointerEvent): void {
    if (!event.isPrimary || (event.button !== 0 && event.button !== 1) || this.drag) {
      return;
    }
    const start = this.viewPoint(event);
    if (!start) {
      return;
    }
    if (this.mode() === 'rectangle' && event.button === 0 && !event.altKey) {
      const corner = this.planPoint(start);
      if (this.inPlan(corner)) {
        this.rectangle.set({start: corner, end: corner});
        this.captureDrag(event, {kind: 'rectangle', corner});
      }
      return;
    }
    if (event.button === 1) {
      event.preventDefault();
    }
    this.captureDrag(event, {kind: 'pan', start, view: this.view()});
  }

  onVertexPointerDown(event: PointerEvent, index: number): void {
    const start = this.pointDragStart(event);
    if (start) {
      this.captureDrag(event, {
        kind: 'vertex',
        index,
        start,
        original: this.mask()[index],
        position: null,
      });
    }
  }

  onEdgePointerDown(event: PointerEvent, index: number): void {
    const start = this.pointDragStart(event);
    if (start) {
      const edge = this.outlineEdges()[index];
      this.captureDrag(event, {kind: 'edge', index, start, endpoints: [edge.start, edge.end]});
    }
  }

  onTablePointerDown(event: PointerEvent, table: RoomTable): void {
    if (!this.tablesMovable()) {
      return;
    }
    const start = this.pointDragStart(event);
    if (start) {
      this.captureDrag(event, {kind: 'table', id: table.id, start, original: table});
    }
  }

  private pointDragStart(event: PointerEvent): PlanPoint | null {
    if (!event.isPrimary || event.button !== 0 || event.altKey || this.drag) {
      return null;
    }
    const start = this.viewPoint(event);
    if (start) {
      event.stopPropagation();
      return this.planPoint(start);
    }
    return null;
  }

  private captureDrag(event: PointerEvent, action: PlanDrag): void {
    this.ignorePointerClick = false;
    this.drag = {
      ...action,
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
    };
    if (action.kind === 'edge' || action.kind === 'vertex') {
      this.draggedOutlinePart.set({kind: action.kind, index: action.index});
    }
    // Keep click and drag events on the same target.
    if (event.target instanceof Element) {
      event.target.setPointerCapture?.(event.pointerId);
    }
  }

  onPointerMove(event: PointerEvent): void {
    const drag = this.drag;
    if (drag?.pointerId !== event.pointerId) {
      return;
    }
    if (
      !this.ignorePointerClick &&
      Math.hypot(event.clientX - drag.clientX, event.clientY - drag.clientY) < DRAG_THRESHOLD
    ) {
      return;
    }
    const point = this.viewPoint(event);
    if (!point) {
      return;
    }
    this.ignorePointerClick = true;
    this.keyboardPosition.set(null);
    if (drag.kind === 'pan') {
      this.panning.set(true);
      this.view.set({
        ...drag.view,
        x: drag.view.x + point.x - drag.start.x,
        y: drag.view.y + point.y - drag.start.y,
      });
    } else {
      const local = this.planPoint(point);
      if (drag.kind === 'rectangle') {
        this.rectangle.set({start: drag.corner, end: this.clampPoint(local)});
      } else if (drag.kind === 'vertex') {
        drag.position = this.clampPoint(this.dragPosition(drag, local));
        this.onShiftChange(event.shiftKey);
      } else if (drag.kind === 'edge') {
        const delta = {x: local.x - drag.start.x, y: local.y - drag.start.y};
        this.moveEdge(drag.index, slideOutlineEdge(...drag.endpoints, delta));
      } else {
        this.previewTableMove(drag, local);
      }
    }
  }

  onPointerEnd(event: PointerEvent): void {
    const drag = this.drag;
    if (drag?.pointerId !== event.pointerId) {
      return;
    }
    this.drag = null;
    this.panning.set(false);
    this.draggedOutlinePart.set(null);
    const completed = this.ignorePointerClick && event.type === 'pointerup';
    const cancelled = this.ignorePointerClick && !completed;
    switch (drag.kind) {
      case 'rectangle': {
        this.rectangle.set(null);
        const end = completed ? this.viewPoint(event) : null;
        if (end) {
          this.finishRectangle(drag.corner, this.clampPoint(this.planPoint(end)));
        }
        break;
      }
      case 'table':
        if (completed) {
          this.finishTableDrag(drag, event);
        }
        this.draggedTable.set(null);
        break;
      case 'vertex':
        if (cancelled) {
          this.moveVertex(drag.index, drag.original);
        }
        break;
      case 'edge':
        if (cancelled) {
          this.moveEdge(drag.index, drag.endpoints);
        }
        break;
    }
  }

  onShiftChange(shift: boolean): void {
    const drag = this.drag;
    if (drag?.kind !== 'vertex' || !drag.position) {
      return;
    }
    const {index, position} = drag;
    const points = this.mask();
    const closed = this.mode() === 'edit-outline';
    const neighbours = [
      points[index - 1] ?? (closed ? points.at(-1) : undefined),
      points[index + 1] ?? (closed ? points[0] : undefined),
    ].filter((point) => point !== undefined);
    this.moveVertex(
      index,
      shift ? snapOutlinePoint(position, neighbours, this.outlineHitRadius() / SIZE) : position,
    );
  }

  private dragPosition({original, start}: PointDrag, point: PlanPoint): PlanPoint {
    return {x: original.x + point.x - start.x, y: original.y + point.y - start.y};
  }

  private previewTableMove(drag: Extract<PlanDrag, {kind: 'table'}>, point: PlanPoint): void {
    const position = this.clampPoint(this.dragPosition(drag, point));
    if (!this.cropped() || pointInRoomOutline(position, this.mask())) {
      this.draggedTable.set({id: drag.id, ...position});
    }
  }

  private finishTableDrag(drag: Extract<PlanDrag, {kind: 'table'}>, event: PointerEvent): void {
    const end = this.viewPoint(event);
    if (end) {
      this.previewTableMove(drag, this.planPoint(end));
    }
    const position = this.draggedTable();
    if (position && (position.x !== drag.original.x || position.y !== drag.original.y)) {
      this.moveTable.emit(position);
    }
  }

  private finishRectangle(start: PlanPoint, end: PlanPoint): void {
    const minimum = this.canvasDistance(8) / SIZE;
    if (Math.abs(start.x - end.x) >= minimum && Math.abs(start.y - end.y) >= minimum) {
      this.rectangle.set(null);
      this.drawRectangle.emit(rectangleOutline(start, end));
    }
  }

  private clampPoint({x, y}: PlanPoint): PlanPoint {
    return {x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y))};
  }

  private inPlan({x, y}: PlanPoint): boolean {
    return x >= 0 && x <= 1 && y >= 0 && y <= 1;
  }

  private moveVertex(index: number, point: PlanPoint): void {
    this.changeOutline.emit(
      this.mask().map((existing, i) => (i === index ? this.clampPoint(point) : existing)),
    );
  }

  private moveEdge(index: number, [start, end]: [PlanPoint, PlanPoint]): void {
    const points = [...this.mask()];
    points[index] = this.clampPoint(start);
    points[(index + 1) % points.length] = this.clampPoint(end);
    this.changeOutline.emit(points);
  }

  onVertexClick(event: MouseEvent, index: number): void {
    event.stopPropagation();
    if (this.ignorePointerClick && event.detail > 0) {
      return;
    }
    if (event.altKey) {
      this.removeVertex(index);
    } else if (this.isOpenEndpoint(index)) {
      this.closeOutline.emit();
    }
  }

  isOpenEndpoint(index: number): boolean {
    return (
      this.mode() === 'outline' &&
      this.mask().length >= 3 &&
      (index === 0 || index === this.mask().length - 1)
    );
  }

  onVertexKey(event: KeyboardEvent, index: number): void {
    const direction = this.arrowDirection(event.key);
    if (direction) {
      event.preventDefault();
      const point = this.mask()[index];
      const {x, y} = this.roomRotation().project({x: point.x * SIZE, y: point.y * SIZE});
      const step = this.canvasDistance(event.shiftKey ? 12 : 3);
      this.moveVertex(
        index,
        this.unrotatedPlanPoint({x: x + direction[0] * step, y: y + direction[1] * step}),
      );
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.removeVertex(index);
    } else if ((event.key === 'Enter' || event.key === ' ') && this.isOpenEndpoint(index)) {
      event.preventDefault();
      this.closeOutline.emit();
    }
  }

  private removeVertex(index: number): void {
    if (this.mode() === 'edit-outline' && this.mask().length > 3) {
      this.changeOutline.emit(this.mask().filter((_, i) => i !== index));
    }
  }

  insertVertex(event: Event, index: number): void {
    event.preventDefault();
    event.stopPropagation();
    const {start, end} = this.outlineEdges()[index];
    let point = {x: (start.x + end.x) / 2, y: (start.y + end.y) / 2};
    if (event instanceof MouseEvent) {
      if (!event.shiftKey || this.ignorePointerClick) {
        return;
      }
      const local = this.viewPoint(event);
      if (!local) {
        return;
      }
      const projected = pointOnEdge(this.planPoint(local), start, end);
      if (!projected) {
        return;
      }
      point = projected;
    }
    const points = [...this.mask()];
    points.splice(index + 1, 0, point);
    this.changeOutline.emit(points);
  }

  resetView(): void {
    this.finishWheelZoom();
    const mask =
      this.mode() === 'outline' || this.mode() === 'rectangle'
        ? this.fittedPlan().mask
        : this.mask();
    this.fittedPlan.set({images: this.images(), mask});
    this.view.set(FITTED_VIEW);
    this.keyboardPosition.set(null);
  }

  zoomCentre(factor: number, table?: PlanPoint): void {
    const {x, y, width, height} = this.frame();
    const centre = {x: x + width / 2, y: y + height / 2};
    if (!table) {
      this.zoomAt(centre, factor);
      return;
    }

    const point = this.roomRotation().project({x: table.x * SIZE, y: table.y * SIZE});
    const view = this.orientedView();
    const marker = {x: view.x + point.x * view.zoom, y: view.y + point.y * view.zoom};
    this.zoomAt(marker, factor, centre);
  }

  private zoomAt(point: PlanPoint, factor: number, target = point): boolean {
    const view = this.view();
    const zoom = Math.min(64, Math.max(0.25, view.zoom * factor));
    const scale = zoom / view.zoom;
    if (scale === 1) {
      return false;
    }
    this.view.set({
      x: target.x - (point.x - view.x) * scale,
      y: target.y - (point.y - view.y) * scale,
      zoom,
    });
    this.keyboardPosition.set(null);
    return true;
  }

  onCanvasClick(event: MouseEvent): void {
    if (this.ignorePointerClick && event.detail > 0) {
      return;
    }
    this.clearSelection();
    if (this.mode() !== 'outline' && this.mode() !== 'tables') {
      return;
    }
    const point = this.viewPoint(event);
    if (point) {
      this.emitPoint(this.planPoint(point));
    }
  }

  private emitPoint(point: PlanPoint): void {
    if (!this.inPlan(point)) {
      return;
    }
    if (this.mode() === 'outline') {
      const nearby = this.mask().findIndex(
        ({x, y}) => Math.hypot(x - point.x, y - point.y) * SIZE <= this.outlineHitRadius(),
      );
      if (nearby >= 0) {
        if (this.isOpenEndpoint(nearby)) {
          this.closeOutline.emit();
        }
        return;
      }
    }
    this.placePoint.emit(point);
  }

  onCanvasKey(event: KeyboardEvent): void {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === '0') {
      event.preventDefault();
      this.resetView();
      return;
    }
    if (['+', '=', '-'].includes(event.key)) {
      event.preventDefault();
      this.zoomCentre(event.key === '-' ? 1 / 1.2 : 1.2);
      return;
    }
    if (this.mode() === 'preview' || this.mode() === 'edit-outline') {
      return;
    }

    const frame = this.visibleFrame();
    const point = this.keyboardPosition();
    const orientedPoint = point
      ? this.roomRotation().project({x: point.x * SIZE, y: point.y * SIZE})
      : {x: frame.x + frame.width / 2, y: frame.y + frame.height / 2};
    const direction = this.arrowDirection(event.key);
    if (direction) {
      event.preventDefault();
      this.moveKeyboardPosition(orientedPoint, frame, direction);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.placeKeyboardPoint(point ?? this.unrotatedPlanPoint(orientedPoint));
    }
  }

  private moveKeyboardPosition(
    point: PlanPoint,
    {x: left, y: top, width, height}: PlanBounds,
    [dx, dy]: [number, number],
  ): void {
    const step = Math.max(width, height) / 40;
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const next = this.clampPoint(
      this.unrotatedPlanPoint({
        x: clamp(point.x + dx * step, left, left + width),
        y: clamp(point.y + dy * step, top, top + height),
      }),
    );
    this.keyboardPosition.set(next);
    if (this.mode() === 'rectangle') {
      this.rectangle.update((rectangle) => rectangle && {...rectangle, end: next});
    }
  }

  private placeKeyboardPoint(position: PlanPoint): void {
    if (this.mode() !== 'rectangle') {
      this.emitPoint(position);
      return;
    }
    const corner = this.rectangle()?.start;
    const next = this.clampPoint(position);
    if (corner) {
      this.finishRectangle(corner, next);
    } else {
      this.rectangle.set({start: next, end: next});
    }
  }

  private arrowDirection(key: string): [number, number] | undefined {
    switch (key) {
      case 'ArrowLeft':
        return [-1, 0];
      case 'ArrowRight':
        return [1, 0];
      case 'ArrowUp':
        return [0, -1];
      case 'ArrowDown':
        return [0, 1];
      default:
        return undefined;
    }
  }

  openRoom(event: Event, id: number): void {
    event.stopPropagation();
    event.preventDefault();
    if (event instanceof MouseEvent && event.detail > 0 && this.ignorePointerClick) {
      return;
    }
    this.selectRoom.emit(id);
  }

  selectMarker(event: Event, id: number): void {
    event.preventDefault();
    event.stopPropagation();
    if (event instanceof MouseEvent && event.detail > 0 && this.ignorePointerClick) {
      return;
    }
    this.selectTable.emit(id);
  }

  clearSelection(): void {
    if (this.activeTable() !== null) {
      this.selectTable.emit(null);
    }
  }

  removeSelectedTable(id: number): void {
    this.deleteTable.emit(id);
    this.canvas().nativeElement.focus({preventScroll: true});
  }
}
