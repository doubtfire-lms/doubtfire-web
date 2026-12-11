import {Entity} from 'ngx-entity-service';
import type {RoomPlan} from 'src/app/api/services/campus-locations.service';

export class LocationRoom extends Entity {
  id: number;
  roomCode: string;
  layout: RoomPlan | null;
  layouts?: RoomPlan[];
}
