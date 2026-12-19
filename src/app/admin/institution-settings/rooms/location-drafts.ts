import {Injectable, signal} from '@angular/core';
import {
  LayerAlignment,
  PlanPoint,
  RoomPlan,
  RoomTable,
} from 'src/app/api/services/campus-locations.service';
import {OutlineMode} from 'src/app/common/tutorial-room/plan-canvas/room-outline';

export interface RoomDraft {
  source: RoomPlan['source'] | null;
  image: File | null;
  mask: PlanPoint[];
  tables: Record<RoomPlan['source'], RoomTable[]>;
  revisions: Partial<Record<RoomPlan['source'], RoomPlan | null>>;
  outline: {mode: OutlineMode; points: PlanPoint[]} | null;
  rotation: number | null;
  addingTables: boolean;
  nextTableId: number;
}

@Injectable()
export class LocationDrafts {
  readonly layers = signal<ReadonlyMap<number, LayerAlignment>>(new Map());
  readonly rooms: Map<number, RoomDraft> = new Map();
}
