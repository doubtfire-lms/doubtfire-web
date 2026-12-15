import {Entity} from 'ngx-entity-service';
import type {PlanPoint, RoomPlan} from 'src/app/api/services/campus-locations.service';

export class LocationRoom extends Entity {
  id: number;
  roomCode: string;
  active?: boolean;
  name?: string | null;
  displayCode?: string;
  buildingCode?: string;
  buildingName?: string;
  floorCode?: string;
  floorLabel?: string;
  locationLabel?: string;
  floorOutline?: PlanPoint[];
  hasRoomImage?: boolean;
  layout: RoomPlan | null;
  layouts?: RoomPlan[];

  get shortLocationLabel(): string | undefined {
    if (!this.buildingCode || !this.floorLabel) {
      return this.locationLabel;
    }
    return `${this.buildingCode} ${this.floorLabel} ${this.displayCode ?? this.roomCode}`;
  }

  get fullLocationLabel(): string | undefined {
    if (!this.buildingCode || !this.floorLabel) {
      return this.locationLabel;
    }
    const building = [this.buildingCode, this.buildingName];
    const room = [this.displayCode ?? this.roomCode, this.name];
    return [...new Set(building), this.floorLabel, ...new Set(room)].filter(Boolean).join(' · ');
  }
}

export type RoomDetails = Pick<LocationRoom, 'roomCode' | 'name' | 'active'>;
export type RoomPlanStatus = Pick<LocationRoom, 'floorOutline' | 'hasRoomImage'>;
