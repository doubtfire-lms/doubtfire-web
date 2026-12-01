import {
  FloorPlanData,
  FloorPlanner,
  FurnitureTypeConfig,
  ToolType,
  WallData,
} from '@robinweitzel/floor-planner';
import {CommonModule} from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {
  FloorPlanExport,
  SvgLayer,
  SvgShape,
  SvgShapeKind,
  importSvgShapes,
  isFloorPlanData,
  readSvgLayers,
} from './floor-plan-svg-import';

const FURNITURE_TYPES: FurnitureTypeConfig[] = [
  {id: 'table', label: 'Table', shape: 'rectangle', defaultWidth: 100, defaultHeight: 60},
  {id: 'round-table', label: 'Round table', shape: 'circle', defaultWidth: 80, defaultHeight: 80},
];

interface PlannerEngine {
  camera: {
    offsetX: number;
    offsetY: number;
    zoom: number;
    pan(dx: number, dy: number): void;
    zoomAt(factor: number, point: {x: number; y: number}): void;
  };
  renderer: {style: Record<string, unknown>};
  dirty: boolean;
}

@Component({
  selector: 'app-floor-plan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './floor-plan.component.html',
})
export class FloorPlanComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvasHost') canvasHost!: ElementRef<HTMLDivElement>;
  @ViewChild('canvasStage') canvasStage!: ElementRef<HTMLDivElement>;

  readonly furnitureTypes = FURNITURE_TYPES;
  readonly math = Math;
  activeTool = 'select';
  plan: FloorPlanData = {version: 1, walls: [], openings: [], furniture: []};
  wallA = '';
  wallB = '';
  convertSvg = true;
  svgLayers: SvgLayer[] = [];
  svgShapeCount = 0;
  selectedShapeIds: Set<string> = new Set();
  selectedShape: SvgShape | null = null;
  imageUrl = '';
  imageName = '';
  imageOpacity = 0.3;
  imageScale = 100;
  referenceVisible = true;
  boxSelectMode = false;
  panMode = false;
  cameraView = {x: 0, y: 0, zoom: 1};
  private panPoint: {x: number; y: number} | null = null;
  private svgDrag: {
    pointerId: number;
    startX: number;
    startY: number;
    initial: Map<string, {x: number; y: number}>;
    moved: boolean;
  } | null = null;
  selectionBox: {startX: number; startY: number; x: number; y: number} | null = null;
  pendingImport: {
    before: FloorPlanData;
    beforeSvgLayers: SvgLayer[];
    beforeScale: number;
    fileName: string;
  } | null = null;
  message = 'Choose a tool, then draw on the canvas. Drag selected items to move them.';

  planner?: FloorPlanner;
  private unsubscribeChange?: () => void;

  ngAfterViewInit(): void {
    this.planner = new FloorPlanner(this.canvasHost.nativeElement, {
      mode: 'edit',
      snap: {grid: true, endpoint: true, gridSize: 10},
    });
    const engine = this.plannerEngine();
    if (engine) {
      engine.renderer.style = {
        ...engine.renderer.style,
        background: '#ffffff',
        wall: '#1f2937',
        wallFill: '#1f2937',
        furnitureFill: '#ffffff',
        furnitureStroke: '#1f2937',
        furnitureLabel: '#1f2937',
        grid: 'rgba(15, 23, 42, 0.06)',
        gridMajor: 'rgba(15, 23, 42, 0.12)',
        selection: '#e11d48',
        selectionGlow: 'rgba(225, 29, 72, 0.2)',
        preview: 'rgba(15, 23, 42, 0.4)',
        openingClear: '#ffffff',
      };
      engine.dirty = true;
    }
    this.syncCamera();
    for (const type of FURNITURE_TYPES) {
      this.planner.registerFurniture(type);
    }
    this.unsubscribeChange = this.planner.on('change', ({plan}) => {
      this.plan = plan;
    });
    this.plan = this.planner.toJSON();
  }

  ngOnDestroy(): void {
    this.unsubscribeChange?.();
    this.planner?.destroy();
    this.clearReference();
  }

  setTool(tool: ToolType, option?: string): void {
    this.panMode = false;
    this.panPoint = null;
    this.svgDrag = null;
    this.boxSelectMode = false;
    const options =
      tool === 'furniture' ? {typeId: option} : tool === 'opening' ? {type: option} : undefined;
    this.planner?.setTool(tool, options);
    this.activeTool = option ? `${tool}:${option}` : tool;
  }

  enablePan(): void {
    const enable = !this.panMode;
    this.setTool('select');
    if (enable) {
      this.panMode = true;
      this.activeTool = 'pan';
    }
  }

  toggleBoxSelect(): void {
    const enable = !this.boxSelectMode;
    this.setTool('select');
    this.boxSelectMode = enable;
  }

  fitPlan(): void {
    this.planner?.zoomToFit();
    this.syncCamera();
  }

  syncCamera(): void {
    const camera = this.plannerEngine()?.camera;
    if (camera) {
      this.cameraView = {x: camera.offsetX, y: camera.offsetY, zoom: camera.zoom};
    }
  }

  onStageWheel(event: WheelEvent): void {
    if (event.target instanceof HTMLCanvasElement) {
      this.syncCamera();
      return;
    }
    const engine = this.plannerEngine();
    if (!engine) {
      return;
    }
    event.preventDefault();
    const stage = this.canvasStage.nativeElement.getBoundingClientRect();
    engine.camera.zoomAt(event.deltaY > 0 ? 0.9 : 1.1, {
      x: event.clientX - stage.left,
      y: event.clientY - stage.top,
    });
    engine.dirty = true;
    this.syncCamera();
  }

  startPan(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    this.panPoint = {x: event.clientX, y: event.clientY};
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  movePan(event: PointerEvent): void {
    if (!this.panPoint) {
      return;
    }
    const engine = this.plannerEngine();
    if (engine) {
      engine.camera.pan(event.clientX - this.panPoint.x, event.clientY - this.panPoint.y);
      engine.dirty = true;
      this.syncCamera();
    }
    this.panPoint = {x: event.clientX, y: event.clientY};
  }

  finishPan(): void {
    this.panPoint = null;
  }

  private plannerEngine(): PlannerEngine | null {
    // floor-planner 1.1.0 keeps its camera and drawing style behind private fields.
    // This adapter is local to the temporary editor until the library exposes them publicly.
    const engine = (this.planner as unknown as {engine?: PlannerEngine})?.engine;
    return engine?.camera && engine?.renderer?.style ? engine : null;
  }

  async upload(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file || !this.planner) {
      return;
    }
    if (this.pendingImport) {
      this.message = 'Confirm or cancel the current upload before choosing another file.';
      return;
    }

    try {
      if (file.name.toLowerCase().endsWith('.json')) {
        const data: unknown = JSON.parse(await file.text());
        if (!isFloorPlanData(data)) {
          throw new Error('This JSON is not a floor-planner export.');
        }
        this.planner.loadJSON(data);
        this.plan = this.planner.toJSON();
        this.clearReference();
        this.svgLayers = readSvgLayers((data as Partial<FloorPlanExport>).svgLayers);
        const savedScale = (data as Partial<FloorPlanExport>).imageScale;
        this.imageScale =
          typeof savedScale === 'number' && Number.isFinite(savedScale)
            ? Math.min(1000, Math.max(50, savedScale))
            : 100;
        this.svgShapeCount = this.svgLayers.reduce(
          (count, layer) => count + layer.shapes.length,
          0,
        );
        this.clearSvgSelection();
        this.fitPlan();
        this.message = `Loaded ${file.name}.`;
        return;
      }

      if (!file.type.startsWith('image/') && !file.name.toLowerCase().endsWith('.svg')) {
        throw new Error('Choose an SVG, image, or floor-planner JSON file.');
      }

      const before = structuredClone(this.planner.toJSON());
      const beforeSvgLayers = structuredClone(this.svgLayers);
      const beforeScale = this.imageScale;
      const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
      const layer = isSvg && this.convertSvg ? importSvgShapes(await file.text(), file.name) : null;
      this.clearReference();
      this.imageUrl = URL.createObjectURL(file);
      this.imageName = file.name;
      this.imageScale = 200;
      this.imageOpacity = isSvg ? 1 : 0.3;
      this.referenceVisible = true;
      this.pendingImport = {before, beforeSvgLayers, beforeScale, fileName: file.name};

      if (layer) {
        this.svgLayers = [...this.svgLayers, layer];
        this.svgShapeCount += layer.shapes.length;
        this.clearSvgSelection();
        this.message = `Previewing ${layer.shapes.length} selectable SVG shapes, including curved paths. Click a shape to label it, then confirm or cancel the upload.`;
      } else {
        this.message = `${file.name} is shown as a tracing reference. Confirm to keep it or cancel to remove it.`;
      }
    } catch (error) {
      this.message = error instanceof Error ? error.message : 'Could not read the file.';
    }
  }

  clearReference(): void {
    if (this.imageUrl) {
      URL.revokeObjectURL(this.imageUrl);
    }
    this.imageUrl = '';
    this.imageName = '';
    this.referenceVisible = true;
    if (!this.svgLayers.length) {
      this.imageScale = 100;
    }
  }

  zoomReference(factor: number): void {
    this.imageScale = Math.min(
      1000,
      Math.max(50, Math.round((this.imageScale * factor) / 25) * 25),
    );
  }

  confirmImport(): void {
    if (!this.pendingImport) {
      return;
    }
    this.message = `Kept the imported elements and reference from ${this.pendingImport.fileName}.`;
    this.pendingImport = null;
  }

  cancelImport(): void {
    if (!this.pendingImport || !this.planner) {
      return;
    }
    const pending = this.pendingImport;
    this.planner.loadJSON(pending.before);
    this.plan = this.planner.toJSON();
    this.svgLayers = pending.beforeSvgLayers;
    this.svgShapeCount = this.svgLayers.reduce((count, layer) => count + layer.shapes.length, 0);
    this.clearSvgSelection();
    this.wallA = '';
    this.wallB = '';
    this.pendingImport = null;
    this.clearReference();
    this.imageScale = pending.beforeScale;
    if (this.plan.walls.length || this.plan.furniture.length) {
      this.fitPlan();
    }
    this.message = 'Upload cancelled. The reference and its previewed elements were removed.';
  }

  selectSvgShape(shape: SvgShape, event: MouseEvent): void {
    event.stopPropagation();
    const relatedIds = shape.objectId
      ? this.svgLayers.flatMap((layer) =>
          layer.shapes.filter((item) => item.objectId === shape.objectId).map((item) => item.id),
        )
      : [shape.id];
    if (event.shiftKey || event.metaKey || event.ctrlKey) {
      const selection = new Set(this.selectedShapeIds);
      const removing = selection.has(shape.id);
      for (const id of relatedIds) {
        if (removing) {
          selection.delete(id);
        } else {
          selection.add(id);
        }
      }
      this.selectedShapeIds = selection;
    } else {
      this.selectedShapeIds = new Set(relatedIds);
    }
    this.selectedShape = this.selectedShapeIds.has(shape.id) ? shape : null;
  }

  svgTransform(shape: SvgShape): string {
    const offset =
      shape.translateX || shape.translateY
        ? `translate(${shape.translateX ?? 0} ${shape.translateY ?? 0})`
        : '';
    return `${offset} ${shape.transform}`.trim();
  }

  startSvgDrag(shape: SvgShape, event: PointerEvent): void {
    if (event.button !== 0 || this.activeTool !== 'select') {
      return;
    }
    event.preventDefault();
    if (!this.selectedShapeIds.has(shape.id) || event.shiftKey || event.ctrlKey || event.metaKey) {
      this.selectSvgShape(shape, event);
    }
    if (!this.selectedShapeIds.has(shape.id) || event.shiftKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const initial: Map<string, {x: number; y: number}> = new Map();
    for (const layer of this.svgLayers) {
      for (const item of layer.shapes) {
        if (this.selectedShapeIds.has(item.id)) {
          initial.set(item.id, {x: item.translateX ?? 0, y: item.translateY ?? 0});
        }
      }
    }
    this.svgDrag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initial,
      moved: false,
    };
    (event.currentTarget as SVGPathElement).setPointerCapture(event.pointerId);
  }

  moveSvgDrag(event: PointerEvent): void {
    const drag = this.svgDrag;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 2) {
      return;
    }
    for (const svg of Array.from(
      this.canvasStage.nativeElement.querySelectorAll<SVGSVGElement>('[data-svg-layer-id]'),
    )) {
      const layer = this.svgLayers.find((item) => item.id === svg.dataset['svgLayerId']);
      const matrix = svg.getScreenCTM();
      if (!layer || !matrix) {
        continue;
      }
      const inverse = matrix.inverse();
      const start = new DOMPoint(drag.startX, drag.startY).matrixTransform(inverse);
      const end = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
      for (const shape of layer.shapes) {
        const origin = drag.initial.get(shape.id);
        if (origin) {
          shape.translateX = origin.x + end.x - start.x;
          shape.translateY = origin.y + end.y - start.y;
        }
      }
    }
    drag.moved = true;
    this.referenceVisible = false;
  }

  finishSvgDrag(event: PointerEvent): void {
    if (!this.svgDrag || this.svgDrag.pointerId !== event.pointerId) {
      return;
    }
    if (this.svgDrag.moved) {
      this.message = `Moved ${this.selectedShapeIds.size} SVG shape${this.selectedShapeIds.size === 1 ? '' : 's'}.`;
    }
    this.svgDrag = null;
  }

  onCanvasPointerDown(): void {
    this.clearSvgSelection();
  }

  deleteSelected(): void {
    if (!this.selectedShapeIds.size) {
      this.planner?.deleteSelected();
      return;
    }
    const count = this.selectedShapeIds.size;
    for (const layer of this.svgLayers) {
      layer.shapes = layer.shapes.filter((shape) => !this.selectedShapeIds.has(shape.id));
    }
    this.svgShapeCount = this.svgLayers.reduce((total, layer) => total + layer.shapes.length, 0);
    this.clearSvgSelection();
    this.referenceVisible = false;
    this.message = `Deleted ${count} SVG shape${count === 1 ? '' : 's'}.`;
  }

  @HostListener('window:keydown', ['$event'])
  onDeleteKey(event: KeyboardEvent): void {
    const target = event.target;
    if (
      !this.selectedShapeIds.size ||
      (event.key !== 'Delete' && event.key !== 'Backspace') ||
      (target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)))
    ) {
      return;
    }
    event.preventDefault();
    this.deleteSelected();
  }

  clearSvgSelection(): void {
    this.selectedShapeIds = new Set();
    this.selectedShape = null;
  }

  startBoxSelection(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    const stage = this.canvasStage.nativeElement.getBoundingClientRect();
    const x = event.clientX - stage.left;
    const y = event.clientY - stage.top;
    this.selectionBox = {startX: x, startY: y, x, y};
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  moveBoxSelection(event: PointerEvent): void {
    if (!this.selectionBox) {
      return;
    }
    const stage = this.canvasStage.nativeElement.getBoundingClientRect();
    this.selectionBox.x = event.clientX - stage.left;
    this.selectionBox.y = event.clientY - stage.top;
  }

  finishBoxSelection(event: PointerEvent): void {
    if (!this.selectionBox) {
      return;
    }
    this.moveBoxSelection(event);
    const stage = this.canvasStage.nativeElement.getBoundingClientRect();
    const left = stage.left + Math.min(this.selectionBox.startX, this.selectionBox.x);
    const right = stage.left + Math.max(this.selectionBox.startX, this.selectionBox.x);
    const top = stage.top + Math.min(this.selectionBox.startY, this.selectionBox.y);
    const bottom = stage.top + Math.max(this.selectionBox.startY, this.selectionBox.y);
    const selection = event.shiftKey ? new Set(this.selectedShapeIds) : new Set<string>();
    if (right - left > 5 && bottom - top > 5) {
      for (const path of Array.from(
        this.canvasStage.nativeElement.querySelectorAll<SVGPathElement>('[data-svg-shape-id]'),
      )) {
        const bounds = path.getBoundingClientRect();
        const x = (bounds.left + bounds.right) / 2;
        const y = (bounds.top + bounds.bottom) / 2;
        if (x >= left && x <= right && y >= top && y <= bottom) {
          selection.add(path.dataset['svgShapeId']!);
        }
      }
    }
    this.selectedShapeIds = selection;
    this.selectedShape =
      this.svgLayers.flatMap((layer) => layer.shapes).find((shape) => selection.has(shape.id)) ??
      null;
    this.selectionBox = null;
    this.boxSelectMode = false;
    this.message = `Selected ${selection.size} SVG shape${selection.size === 1 ? '' : 's'} in the box.`;
  }

  cancelBoxSelection(): void {
    this.selectionBox = null;
    this.boxSelectMode = false;
  }

  classifySelected(kind: SvgShapeKind): void {
    if (!this.selectedShapeIds.size) {
      return;
    }
    const objectId = this.selectedShape?.objectId ?? crypto.randomUUID();
    for (const layer of this.svgLayers) {
      for (const shape of layer.shapes) {
        if (this.selectedShapeIds.has(shape.id)) {
          shape.kind = kind;
          shape.objectId = objectId;
        }
      }
    }
    this.message = `Marked ${this.selectedShapeIds.size} SVG shape${this.selectedShapeIds.size === 1 ? '' : 's'} as ${kind}.`;
  }

  private exportData(): FloorPlanExport {
    return {...this.planner!.toJSON(), svgLayers: this.svgLayers, imageScale: this.imageScale};
  }

  joinWalls(): void {
    if (!this.planner || !this.wallA || !this.wallB || this.wallA === this.wallB) {
      this.message = 'Select two different walls to join.';
      return;
    }
    const plan = this.planner.toJSON();
    const first = plan.walls.find((wall) => wall.id === this.wallA);
    const second = plan.walls.find((wall) => wall.id === this.wallB);
    if (!first || !second) {
      this.message = 'One of the selected walls is no longer in the plan.';
      return;
    }

    const ends = (wall: WallData) => [
      {
        x: wall.x1,
        y: wall.y1,
        set: (x: number, y: number) => {
          wall.x1 = x;
          wall.y1 = y;
        },
      },
      {
        x: wall.x2,
        y: wall.y2,
        set: (x: number, y: number) => {
          wall.x2 = x;
          wall.y2 = y;
        },
      },
    ];
    const pairs = ends(first).flatMap((a) =>
      ends(second).map((b) => ({a, b, distance: Math.hypot(a.x - b.x, a.y - b.y)})),
    );
    const nearest = pairs.sort((a, b) => a.distance - b.distance)[0];
    const x = Math.round((nearest.a.x + nearest.b.x) / 2);
    const y = Math.round((nearest.a.y + nearest.b.y) / 2);
    nearest.a.set(x, y);
    nearest.b.set(x, y);
    this.planner.loadJSON(plan);
    this.plan = this.planner.toJSON();
    this.message = `Joined the nearest endpoints at (${x}, ${y}).`;
  }

  logJson(): void {
    if (!this.planner) {
      return;
    }
    const data = this.exportData();
    // The temporary editor intentionally exposes its payload in DevTools.
    // eslint-disable-next-line no-console
    console.log('Floor plan data:', data);
    // eslint-disable-next-line no-console
    console.log('Floor plan JSON:', JSON.stringify(data, null, 2));
    this.message = 'Logged the floor plan object and JSON string to the browser console.';
  }

  downloadJson(): void {
    if (!this.planner) {
      return;
    }
    const blob = new Blob([JSON.stringify(this.exportData(), null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'floor-plan.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  resetPlan(): void {
    if (!this.planner) {
      return;
    }
    this.planner.loadJSON({version: 1, walls: [], openings: [], furniture: []});
    this.plan = this.planner.toJSON();
    this.svgLayers = [];
    this.svgShapeCount = 0;
    this.clearSvgSelection();
    this.wallA = '';
    this.wallB = '';
    this.pendingImport = null;
    this.clearReference();
    this.message = 'Started a blank floor plan.';
  }
}
