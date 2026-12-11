import {EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {LocationRoom} from 'src/app/api/models/locations/location-room';
import API_URL from 'src/app/config/constants/apiUrl';
import type {FloorLocation} from '../campus-locations.service';

@Injectable({providedIn: 'root'})
export class LocationRoomService extends EntityService<LocationRoom> {
  private readonly collectionEndpointFormat =
    'campuses/:campusId:/buildings/:buildingId:/floors/:floorId:/rooms';
  protected readonly endpointFormat = `${this.collectionEndpointFormat}/:id:`;

  constructor(httpClient: HttpClient) {
    super(httpClient, API_URL);
    this.mapping.addKeys('id', 'roomCode', 'floorOutline', 'layout', 'layouts');
  }

  protected override createInstanceFrom(): LocationRoom {
    return new LocationRoom();
  }

  createRoom(location: FloorLocation, roomCode: string) {
    return this.create(location, {
      endpointFormat: this.collectionEndpointFormat,
      body: {room_code: roomCode},
    });
  }

  updateRoom(location: FloorLocation, id: number, roomCode: string) {
    return this.update(
      {...location, id},
      {body: {room_code: roomCode}, entity: new LocationRoom()},
    );
  }
}
