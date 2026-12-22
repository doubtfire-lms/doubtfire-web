import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {firstValueFrom} from 'rxjs';
import {PRESERVE_HTTP_ERROR} from 'src/app/common/services/http-error-context';
import API_URL from 'src/app/config/constants/apiUrl';
import {
  TutorialSession,
  TutorialSessionParticipant,
  TutorialSessionTable,
} from '../../models/tutorial-session';
import {TutorialSessionService} from '../tutorial-session.service';

describe('TutorialSessionService', () => {
  let service: TutorialSessionService;
  let http: HttpTestingController;
  const current = `${API_URL}/tutorials/17/sessions/current`;
  const path = `${API_URL}/tutorial_sessions/42`;
  const tutor = {id: 6, user_id: 8, name: 'Alex', role: 'tutor', personal_queue_open: false};
  const session = {
    id: 42,
    tutorial_id: 17,
    room_id: null,
    room_layout_id: null,
    week_start_on: '2026-12-07',
    opened_at: '2026-12-07T09:45:00+11:00',
    started_at: null,
    starts_at: '2026-12-07T10:00:00+11:00',
    ends_at: '2026-12-07T12:00:00+11:00',
    tutor_accessible: true,
    queue_open: false,
    participants: [tutor],
    tables: [],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    service = TestBed.inject(TutorialSessionService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('returns null for an unstarted week and joins only on explicit request', async () => {
    const lookup = firstValueFrom(service.getCurrent(17));
    http
      .expectOne({method: 'GET', url: current})
      .flush(null, {status: 204, statusText: 'No Content'});
    expect(await lookup).toBeNull();
    http.expectNone(`${current}/join`);

    const join = firstValueFrom(service.join(17));
    http.expectOne({method: 'POST', url: `${current}/join`}).flush(session);
    const result = await join;
    expect(result).toBeInstanceOf(TutorialSession);
    expect(result).toMatchObject({
      id: 42,
      tutorialId: 17,
      roomId: null,
      roomLayoutId: null,
      weekStartOn: '2026-12-07',
      openedAt: new Date(session.opened_at),
      startedAt: null,
      startsAt: new Date(session.starts_at),
      endsAt: new Date(session.ends_at),
      tutorAccessible: true,
      queueOpen: false,
      tables: [],
    });
    expect(result.participants[0]).toBeInstanceOf(TutorialSessionParticipant);
    expect(result.participants[0]).toMatchObject({userId: 8, personalQueueOpen: false});
  });

  it('maps the shared tutorial start separately from room entry and scheduled time', async () => {
    const start = firstValueFrom(service.startTutorial(42));
    const startedAt = '2026-12-07T10:05:00+11:00';
    http
      .expectOne({method: 'POST', url: `${path}/start`})
      .flush({...session, started_at: startedAt, queue_open: true});
    expect(await start).toMatchObject({
      openedAt: new Date(session.opened_at),
      startsAt: new Date(session.starts_at),
      startedAt: new Date(startedAt),
      queueOpen: true,
    });
  });

  it('maps session tables and replaces departed participants and removed tables on a fresh read', async () => {
    const first = firstValueFrom(service.getSession(42));
    const request = http.expectOne({method: 'GET', url: path});
    expect(request.request.context.get(PRESERVE_HTTP_ERROR)).toBe(true);
    request.flush({
      ...session,
      room_id: 3,
      room_layout_id: 5,
      tables: [{id: 7, room_table_id: 9, label: 'A', x: 0.2, y: 0.7, access: 'assigned_only'}],
    });
    const snapshot = await first;
    expect(snapshot.tables[0]).toBeInstanceOf(TutorialSessionTable);
    expect(snapshot.tables[0]).toMatchObject({
      id: 7,
      roomTableId: 9,
      access: 'assigned_only',
      x: 0.2,
      y: 0.7,
    });
    const next = firstValueFrom(service.getSession(42));
    http.expectOne(path).flush({...session, participants: [], starts_at: null, ends_at: null});
    expect(await next).toMatchObject({participants: [], tables: [], startsAt: null, endsAt: null});
  });

  it('sends the queue flag even when closing and accepts a bodyless leave response', async () => {
    const update = firstValueFrom(service.setPersonalQueueOpen(42, false));
    const request = http.expectOne({method: 'PATCH', url: `${path}/participation`});
    expect(request.request.body).toEqual({personal_queue_open: false});
    request.flush(tutor);
    expect(await update).toMatchObject({id: 6, userId: 8, personalQueueOpen: false});
    const leave = firstValueFrom(service.leave(42));
    http
      .expectOne({method: 'POST', url: `${path}/leave`})
      .flush(null, {status: 204, statusText: 'No Content'});
    await leave;
  });

  it('skips image requests when the session layout was deleted', async () => {
    const plan = firstValueFrom(service.getRoomPlan(42));
    http.expectOne(`${path}/layout`).flush(null, {status: 204, statusText: 'No Content'});
    expect(await plan).toBeNull();
  });

  it('applies the room orientation once to a standalone image', async () => {
    const plan = firstValueFrom(service.getRoomPlan(42));
    http
      .expectOne(`${path}/layout`)
      .flush({source: 'image', rotation: 90, scale: 2, mask_points: [], layers: []});
    const image = new Blob(['image'], {type: 'image/png'});
    const request = http.expectOne(`${path}/layout/image`);
    expect(request.request.responseType).toBe('blob');
    request.flush(image);
    expect(await plan).toMatchObject({
      rotation: 90,
      scale: 2,
      images: [{rotation: 0, scale: 1, blob: image}],
    });
  });

  it('retains layer order, transforms and outline when a floor image fails', async () => {
    const plan = firstValueFrom(service.getRoomPlan(42));
    const mask = [
      {x: 0, y: 0},
      {x: 1, y: 0},
      {x: 1, y: 1},
    ];
    const layer = {rotation: 45, scale: 0.8, offset_x: 0.2, offset_y: 0.1, opacity: 0.7};
    http.expectOne(`${path}/layout`).flush({
      source: 'floor',
      rotation: 0,
      scale: 1,
      mask_points: mask,
      layers: [
        {...layer, id: 9},
        {...layer, id: 4},
      ],
    });
    const image = new Blob(['floor'], {type: 'image/png'});
    http.expectOne(`${path}/layout/layers/4/image`).flush(image);
    http
      .expectOne(`${path}/layout/layers/9/image`)
      .flush(null, {status: 404, statusText: 'Not Found'});
    expect(await plan).toMatchObject({
      mask,
      images: [
        {...layer, blob: null},
        {...layer, blob: image},
      ],
    });
  });
});
