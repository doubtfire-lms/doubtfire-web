import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  signal,
} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {DEFAULT_ROOM_PLAN_ORIENTATION} from 'src/app/api/models/locations/room-plan-orientation';
import {TutorialSessionTable} from 'src/app/api/models/tutorial-session';
import {SessionRoomPlan} from 'src/app/api/services/tutorial-session.service';
import {PlanImage} from '../plan-canvas/plan-canvas-bounds';
import {PlanCanvasComponent} from '../plan-canvas/plan-canvas.component';

@Component({
  selector: 'f-room-map',
  imports: [MatButtonModule, MatIconModule, PlanCanvasComponent],
  templateUrl: 'room-map.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {class: 'block min-w-0'},
})
export class RoomMapComponent {
  readonly plan = input.required<SessionRoomPlan | null>();
  readonly tables = input.required<TutorialSessionTable[]>();
  readonly images = signal<PlanImage[]>([]);
  readonly orientation = computed(() => this.plan() ?? DEFAULT_ROOM_PLAN_ORIENTATION);
  readonly mask = computed(() => this.plan()?.mask ?? []);
  readonly selectedId = model<number | null>(null);
  readonly markerColours = computed(() => {
    const colours = {open: '#2563eb', assigned_only: '#7e22ce', closed: '#475569'};
    return new Map(this.tables().map(({id, access}) => [id, colours[access]] as const));
  });
  readonly selected = computed(() => this.tables().find((table) => table.id === this.selectedId()));

  constructor() {
    effect((onCleanup) => {
      const images = (this.plan()?.images ?? []).flatMap(({blob, ...alignment}) =>
        blob ? [{...alignment, url: URL.createObjectURL(blob)}] : [],
      );
      this.images.set(images);
      this.selectedId.set(null);
      onCleanup(() => images.forEach(({url}) => URL.revokeObjectURL(url)));
    });
  }

  removeFailedImage(url: string): void {
    this.images.update((images) => images.filter((image) => image.url !== url));
  }
}
