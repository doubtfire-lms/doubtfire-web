import {EntityMapping, EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {
  TutorialSession,
  TutorialSessionParticipant,
  TutorialSessionTable,
} from '../models/tutorial-session';
import {MappingFunctions} from './mapping-fn';

@Injectable({providedIn: 'root'})
export class TutorialSessionService extends EntityService<TutorialSession> {
  protected readonly endpointFormat = 'tutorial_sessions/:id:';
  private readonly currentEndpointFormat = 'tutorials/:tutorialId:/sessions/current';
  private readonly participantMapping: EntityMapping<TutorialSessionParticipant> =
    new EntityMapping();
  private readonly tableMapping: EntityMapping<TutorialSessionTable> = new EntityMapping();

  constructor(private readonly http: HttpClient) {
    super(http, API_URL);
    this.participantMapping.addKeys('id', 'userId', 'name', 'role', 'personalQueueOpen');
    this.tableMapping.addKeys('id', 'roomTableId', 'label', 'x', 'y', 'access');
    this.mapping.addKeys(
      'id',
      'tutorialId',
      'roomId',
      'roomLayoutId',
      'weekStartOn',
      {keys: 'openedAt', toEntityFn: MappingFunctions.mapDate},
      {keys: 'startsAt', toEntityFn: (data, key) => (data[key] ? new Date(data[key]) : null)},
      {keys: 'endsAt', toEntityFn: (data, key) => (data[key] ? new Date(data[key]) : null)},
      'tutorAccessible',
      'queueOpen',
      {
        keys: 'participants',
        toEntityFn: (data: {participants: object[]}) =>
          data.participants.map((participant) => this.buildParticipant(participant)),
      },
      {
        keys: 'tables',
        toEntityFn: (data: {tables: object[]}) =>
          data.tables.map((json) => {
            const table = new TutorialSessionTable();
            table.updateFromJson(json, this.tableMapping);
            return table;
          }),
      },
    );
  }

  protected override createInstanceFrom(): TutorialSession {
    return new TutorialSession();
  }

  private buildParticipant(json: object): TutorialSessionParticipant {
    const participant = new TutorialSessionParticipant();
    participant.updateFromJson(json, this.participantMapping);
    return participant;
  }

  getCurrent(tutorialId: number): Observable<TutorialSession | null> {
    const path = this.buildEndpoint(this.currentEndpointFormat, {tutorialId});
    return this.http
      .get<object | null>(path)
      .pipe(map((data) => (data === null ? null : this.buildInstance(data))));
  }

  join(tutorialId: number): Observable<TutorialSession> {
    return this.create(
      {tutorialId},
      {endpointFormat: `${this.currentEndpointFormat}/join`, body: {}},
    );
  }

  getSession(id: number): Observable<TutorialSession> {
    return this.get(id);
  }

  setPersonalQueueOpen(id: number, open: boolean): Observable<TutorialSessionParticipant> {
    const path = this.buildEndpoint(`${this.endpointFormat}/participation`, {id});
    return this.http
      .patch<object>(path, {personal_queue_open: open})
      .pipe(map((data) => this.buildParticipant(data)));
  }

  leave(id: number): Observable<void> {
    const path = this.buildEndpoint(`${this.endpointFormat}/leave`, {id});
    return this.http.post<void>(path, {});
  }
}
