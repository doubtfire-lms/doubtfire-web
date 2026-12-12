import {Entity} from 'ngx-entity-service';
import type {PlanPoint, RoomPlan} from 'src/app/api/services/campus-locations.service';

export class LocationRoom extends Entity {
  id: number;
  roomCode: string;
  name?: string | null;
  floorOutline?: PlanPoint[];
  hasRoomImage?: boolean;
  layout: RoomPlan | null;
  layouts?: RoomPlan[];
}

export type RoomDetails = Pick<LocationRoom, 'roomCode' | 'name'>;
export type RoomPlanStatus = Pick<LocationRoom, 'floorOutline' | 'hasRoomImage'>;
