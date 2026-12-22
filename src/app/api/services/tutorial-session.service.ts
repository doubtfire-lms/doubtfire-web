import {EntityMapping, EntityService} from 'ngx-entity-service';
import {HttpClient, HttpContext} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, catchError, forkJoin, map, of, switchMap} from 'rxjs';
import {PRESERVE_HTTP_ERROR} from 'src/app/common/services/http-error-context';
import API_URL from 'src/app/config/constants/apiUrl';
import {RoomPlanOrientation} from '../models/locations/room-plan-orientation';
import {
  TutorialSession,
  TutorialSessionParticipant,
  TutorialSessionTable,
} from '../models/tutorial-session';
import {FloorLayer, LayerAlignment, PlanPoint} from './campus-locations.service';
import {MappingFunctions} from './mapping-fn';

export interface SessionStudent {
  project_id: number;
  name: string;
  student_id: string | null;
  table_id: number | null;
  current_table_id: number | null;
  current_visit_id: number | null;
}

interface SessionLayout extends RoomPlanOrientation {
  source: 'image' | 'floor';
  mask_points: PlanPoint[];
  layers: FloorLayer[];
}

export interface SessionRoomPlan extends RoomPlanOrientation {
  mask: PlanPoint[];
  images: (Omit<LayerAlignment, 'name'> & {blob: Blob | null})[];
}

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
      {keys: 'startedAt', toEntityFn: (data, key) => (data[key] ? new Date(data[key]) : null)},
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

  startTutorial(id: number): Observable<TutorialSession> {
    return this.create({id}, {endpointFormat: `${this.endpointFormat}/start`, body: {}});
  }

  getSession(id: number): Observable<TutorialSession> {
    const path = this.buildEndpoint(this.endpointFormat, {id});
    const context = new HttpContext().set(PRESERVE_HTTP_ERROR, true);
    return this.http.get<object>(path, {context}).pipe(map((data) => this.buildInstance(data)));
  }

  getRoomPlan(id: number): Observable<SessionRoomPlan | null> {
    const path = this.buildEndpoint(`${this.endpointFormat}/layout`, {id});
    return this.http.get<SessionLayout | null>(path).pipe(
      switchMap((layout) => {
        if (!layout) {
          return of(null);
        }

        const layers =
          layout.source === 'floor'
            ? layout.layers.map((layer) => ({...layer, path: `${path}/layers/${layer.id}/image`}))
            : [
                {
                  path: `${path}/image`,
                  rotation: 0,
                  scale: 1,
                  offset_x: 0,
                  offset_y: 0,
                  opacity: 1,
                },
              ];
        const requests = layers.map(({path, ...alignment}) =>
          this.http.get(path, {responseType: 'blob'}).pipe(
            catchError(() => of(null)),
            map((blob) => ({...alignment, blob})),
          ),
        );
        const images$: Observable<SessionRoomPlan['images']> = requests.length
          ? forkJoin(requests)
          : of([]);
        return images$.pipe(
          map((images) => ({
            rotation: layout.rotation,
            scale: layout.scale,
            mask: layout.mask_points,
            images,
          })),
        );
      }),
    );
  }

  setPersonalQueueOpen(id: number, open: boolean): Observable<TutorialSessionParticipant> {
    const path = this.buildEndpoint(`${this.endpointFormat}/participation`, {id});
    return this.http
      .patch<object>(path, {personal_queue_open: open})
      .pipe(map((data) => this.buildParticipant(data)));
  }

  getAllocations(id: number): Observable<SessionStudent[]> {
    const path = this.buildEndpoint(`${this.endpointFormat}/allocations`, {id});
    return this.http.get<SessionStudent[]>(path);
  }

  setTableAccess(
    id: number,
    table: TutorialSessionTable,
    access: TutorialSessionTable['access'],
  ): Observable<void> {
    const path = this.buildEndpoint(`${this.endpointFormat}/tables/:tableId:`, {
      id,
      tableId: table.id,
    });
    return this.http.patch<void>(path, {access, previous_access: table.access});
  }

  removeFromTable(id: number, tableId: number, student: SessionStudent): Observable<void> {
    const path = this.buildEndpoint(
      `${this.endpointFormat}/tables/:tableId:/students/:projectId:`,
      {
        id,
        tableId,
        projectId: student.project_id,
      },
    );
    const params: Record<string, boolean | number> = {allocated: student.table_id === tableId};
    if (student.current_table_id === tableId) {
      params.visit_id = student.current_visit_id;
    }
    return this.http.delete<void>(path, {params});
  }

  setAllocation(id: number, student: SessionStudent, tableId: number): Observable<void> {
    const path = this.buildEndpoint(`${this.endpointFormat}/allocations/:projectId:`, {
      id,
      projectId: student.project_id,
    });
    return this.http.put<void>(path, {
      table_id: tableId,
      previous_table_id: student.table_id ?? undefined,
    });
  }

  leave(id: number): Observable<void> {
    const path = this.buildEndpoint(`${this.endpointFormat}/leave`, {id});
    return this.http.post<void>(path, {});
  }
}
