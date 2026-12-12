import {EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {LocationRoom, RoomDetails} from 'src/app/api/models/locations/location-room';
import API_URL from 'src/app/config/constants/apiUrl';
import type {FloorLocation} from '../campus-locations.service';

@Injectable({providedIn: 'root'})
export class LocationRoomService extends EntityService<LocationRoom> {
  private readonly collectionEndpointFormat =
    'campuses/:campusId:/buildings/:buildingId:/floors/:floorId:/rooms';
  protected readonly endpointFormat = `${this.collectionEndpointFormat}/:id:`;

  constructor(httpClient: HttpClient) {
    super(httpClient, API_URL);
    this.mapping.addKeys(
      'id',
      'roomCode',
      'active',
      'name',
      'displayCode',
      'buildingCode',
      'buildingName',
      'floorCode',
      'floorLabel',
      'locationLabel',
      'floorOutline',
      'hasRoomImage',
      'layout',
      'layouts',
    );
  }

  protected override createInstanceFrom(): LocationRoom {
    return new LocationRoom();
  }

  searchForTutorial(unitId: number, campusId: number, query: string) {
    return this.query(
      {unitId, campusId},
      {endpointFormat: 'units/:unitId:/campuses/:campusId:/rooms', params: {query}},
    );
  }

  createRoom(location: FloorLocation, {roomCode, name}: RoomDetails) {
    return this.create(location, {
      endpointFormat: this.collectionEndpointFormat,
      body: {room_code: roomCode, name},
    });
  }

  updateRoom(location: FloorLocation, id: number, {roomCode, name, active}: Partial<RoomDetails>) {
    return this.update(
      {...location, id},
      {body: {room_code: roomCode, name, active}, entity: new LocationRoom()},
    );
  }
}
