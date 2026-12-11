import {Entity} from 'ngx-entity-service';
import type {PlanPoint, RoomPlan} from 'src/app/api/services/campus-locations.service';

export class LocationRoom extends Entity {
  id: number;
  roomCode: string;
  floorOutline?: PlanPoint[];
  layout: RoomPlan | null;
  layouts?: RoomPlan[];
}
