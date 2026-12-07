import {pointer} from 'd3';
import Konva from 'konva';
import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';

interface TableMarker {
  id: number;
  label: string;
  x: number;
  y: number;
}

interface FloorPlan {
  file: File;
  url: string;
  image: HTMLImageElement;
  width: number;
  height: number;
}

@Component({
  selector: 'df-room-table-mapper',
  imports: [MatButtonModule],
  templateUrl: './room-table-mapper.component.html',
})
export class RoomTableMapperComponent {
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

  private readonly preview = viewChild<ElementRef<HTMLDivElement>>('preview');

  constructor() {
    effect((onCleanup) => {
      const host = this.preview()?.nativeElement;
      const plan = this.plan();
      if (!host || !plan) {
        return;
      }

      const stage = new Konva.Stage({container: host});
      const layer = new Konva.Layer({listening: false});
      stage.add(layer);
      layer.add(new Konva.Image({image: plan.image, opacity: 0.25}));

      const radius = plan.width * this.tableRadiusFraction;
      this.tables().forEach((table) => {
        const x = table.x * plan.width;
        const y = table.y * plan.height;
        layer.add(
          new Konva.Circle({
            x,
            y,
            radius,
            fill: '#153c5c',
            stroke: 'white',
            strokeWidth: radius * 0.015,
          }),
        );
        layer.add(
          new Konva.Text({
            x: x - radius,
            y: y - radius,
            width: 2 * radius,
            height: 2 * radius,
            text: table.label,
            align: 'center',
            verticalAlign: 'middle',
            fontSize: this.labelSize(table.label, radius),
            fontStyle: 'bold',
            fill: 'white',
          }),
        );
      });

      const resize = () => {
        const width = host.clientWidth;
        const scale = width / plan.width;
        stage.size({width, height: plan.height * scale});
        layer.scale({x: scale, y: scale});
        layer.draw();
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      onCleanup(() => {
        observer.disconnect();
        stage.destroy();
      });
    });

    this.destroyRef.onDestroy(() => {
      const plan = this.plan();
      if (plan) {
        URL.revokeObjectURL(plan.url);
      }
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
      this.plan.set({file, url, image, width: image.naturalWidth, height: image.naturalHeight});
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
    if (plan) URL.revokeObjectURL(plan.url);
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
