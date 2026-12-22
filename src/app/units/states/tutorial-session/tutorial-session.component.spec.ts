import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {ActivatedRoute, Router, convertToParamMap, provideRouter} from '@angular/router';
import {BehaviorSubject, of} from 'rxjs';
import {UserService} from 'src/app/api/models/doubtfire-model';
import {AlertService} from 'src/app/common/services/alert.service';
import {PlanCanvasComponent} from 'src/app/common/tutorial-room/plan-canvas/plan-canvas.component';
import API_URL from 'src/app/config/constants/apiUrl';
import {TutorialSessionComponent} from './tutorial-session.component';

describe('TutorialSessionComponent', () => {
  const path = `${API_URL}/tutorial_sessions/42`;
  const join = `${API_URL}/tutorials/17/sessions/current/join`;
  const now = Date.parse('2026-12-07T10:00:00Z');
  const me = {id: 1, user_id: 8, role: 'tutor', name: 'Alex', personal_queue_open: false};
  const colleague = {id: 2, user_id: 9, role: 'tutor', name: 'Sam', personal_queue_open: true};
  const snapshot = {
    id: 42,
    tutorial_id: 17,
    room_id: null,
    room_layout_id: null,
    started_at: new Date(now).toISOString(),
    starts_at: new Date(now).toISOString(),
    ends_at: new Date(now + 3600_000).toISOString(),
    tutor_accessible: true,
    queue_open: true,
    participants: [me],
    tables: [],
  };
  let fixture: ComponentFixture<TutorialSessionComponent>;
  let http: HttpTestingController;
  let page: HTMLElement;
  let params: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  let hidden: boolean;
  const alerts = {error: vi.fn(), success: vi.fn()};

  beforeEach(async () => {
    params = new BehaviorSubject(convertToParamMap({sessionId: '42'}));
    const unit = {
      code: 'FIT1000',
      tutorialFromId: (id: number) =>
        id === 17 ? {abbreviation: 'LAB01', displayLocation: 'G01'} : undefined,
    };
    await TestBed.configureTestingModule({
      imports: [TutorialSessionComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        {provide: ActivatedRoute, useValue: {parent: {data: of({unit})}, paramMap: params}},
        {provide: UserService, useValue: {currentUser: {id: 8}}},
        {provide: AlertService, useValue: alerts},
      ],
    }).compileComponents();
    alerts.error.mockClear();
    hidden = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    vi.useFakeTimers();
    vi.setSystemTime(now);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TutorialSessionComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
    vi.advanceTimersByTime(0);
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    vi.restoreAllMocks();
    http.verify();
  });

  function render(data: object = snapshot): void {
    http.expectOne({method: 'GET', url: path}).flush(data);
    fixture.detectChanges();
  }

  function button(label: string): HTMLButtonElement | undefined {
    return Array.from(page.querySelectorAll('button')).find((item) =>
      item.textContent.includes(label),
    );
  }

  function fail(status = 503): void {
    http.expectOne(path).flush(null, {status, statusText: 'Session request failed'});
    fixture.detectChanges();
  }

  it('reads on direct entry and updates tutors, students and queue state every five seconds', () => {
    render();
    expect(page.textContent).toContain('Alex (you)');
    expect(page.textContent).toContain('No room is assigned');
    expect(button('Refresh')).toBeUndefined();
    http.expectNone(join);
    vi.advanceTimersByTime(4999);
    http.expectNone(path);
    vi.advanceTimersByTime(1);
    render({
      ...snapshot,
      participants: [me, colleague, {id: 3, user_id: 10, role: 'student', name: 'Kim'}],
    });
    expect(page.textContent).toContain('Tutors in the room (2)');
    expect(page.textContent).toContain('Students in the room (1)');
    expect(page.textContent).not.toContain('Kim');
    expect(page.textContent).toContain('Personal queue open');
    vi.advanceTimersByTime(5000);
    render();
    expect(page.textContent).not.toContain('Sam');
    expect(page.textContent).not.toContain('Kim');
  });

  it('skips overlapping reads, pauses while hidden and cancels pending reads on teardown', () => {
    const first = http.expectOne(path);
    vi.advanceTimersByTime(10_000);
    http.expectNone(path);
    expect(first.cancelled).toBe(false);
    hidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    expect(first.cancelled).toBe(true);
    vi.advanceTimersByTime(20_000);
    http.expectNone(path);
    hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(0);
    const resumed = http.expectOne(path);
    fixture.destroy();
    expect(resumed.cancelled).toBe(true);
    vi.advanceTimersByTime(10_000);
    http.expectNone(path);
  });

  it('cancels an older poll during queue changes and reads again after the write', () => {
    render();
    vi.advanceTimersByTime(5000);
    const poll = http.expectOne(path);
    page.querySelector<HTMLButtonElement>('mat-slide-toggle button').click();
    fixture.detectChanges();
    expect(poll.cancelled).toBe(true);
    expect(button('Leave room').disabled).toBe(true);
    const update = http.expectOne({method: 'PATCH', url: `${path}/participation`});
    expect(update.request.body).toEqual({personal_queue_open: true});
    vi.advanceTimersByTime(5000);
    http.expectNone(path);
    const open = {...me, personal_queue_open: true};
    update.flush(open);
    vi.advanceTimersByTime(0);
    render({...snapshot, participants: [open]});
    expect(page.textContent).toContain('Shared and personal queues open');
  });

  it('restores the toggle and resumes polling when a participation change fails', () => {
    render();
    const toggle = page.querySelector<HTMLButtonElement>('mat-slide-toggle button');
    toggle.click();
    http.expectOne(`${path}/participation`).flush(null, {status: 409, statusText: 'Conflict'});
    vi.advanceTimersByTime(0);
    render();
    expect(toggle.getAttribute('aria-checked')).toBe('false');
    expect(alerts.error).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(5000);
    render();
  });

  it('offers explicit re-entry after leaving from another tab and navigates after a successful leave', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    render();
    vi.advanceTimersByTime(5000);
    render({...snapshot, participants: [colleague]});
    expect(button('Leave room')).toBeUndefined();
    http.expectNone(join);
    button('Enter room').click();
    http.expectOne({method: 'POST', url: join}).flush(snapshot);
    vi.advanceTimersByTime(0);
    render();
    button('Leave room').click();
    const leave = http.expectOne({method: 'POST', url: `${path}/leave`});
    vi.advanceTimersByTime(5000);
    http.expectNone(path);
    expect(navigate).not.toHaveBeenCalled();
    leave.flush(null, {status: 204, statusText: 'No Content'});
    expect(navigate).toHaveBeenCalledWith(['../../tutorials'], {
      relativeTo: TestBed.inject(ActivatedRoute),
    });
    await Promise.resolve();
  });

  it('stays in the room and resumes polling after a failed leave', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    render();
    button('Leave room').click();
    http
      .expectOne({method: 'POST', url: `${path}/leave`})
      .flush(null, {status: 503, statusText: 'Unavailable'});
    expect(navigate).not.toHaveBeenCalled();
    expect(alerts.error).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(0);
    render();
    expect(button('Leave room').disabled).toBe(false);
    vi.advanceTimersByTime(5000);
    render();
  });

  it('keeps the last snapshot through outages and offers manual retry only after four failures', () => {
    render();
    for (let count = 1; count <= 4; count++) {
      vi.advanceTimersByTime(5000);
      fail();
      expect(page.textContent).toContain('Alex (you)');
      expect(!!button('Retry now')).toBe(count === 4);
    }
    vi.advanceTimersByTime(10_000);
    http.expectNone(path);
    button('Retry now').click();
    render();
    expect(button('Retry now')).toBeUndefined();
    vi.advanceTimersByTime(5000);
    render();
  });

  it('backs off during initial loading and recovers automatically', () => {
    fail();
    expect(button('Retry now')).toBeUndefined();
    for (let attempt = 0; attempt < 3; attempt++) {
      vi.advanceTimersByTime(5000);
      fail();
    }
    expect(button('Retry now')).toBeDefined();
    vi.advanceTimersByTime(29_999);
    http.expectNone(path);
    vi.advanceTimersByTime(1);
    render();
    expect(button('Retry now')).toBeUndefined();
    expect(page.textContent).toContain('Alex (you)');
  });

  it.each([403, 404])('clears protected content and stops polling on HTTP %i', (status) => {
    render();
    vi.advanceTimersByTime(5000);
    fail(status);
    expect(page.querySelector('[role="alert"]')).toBeTruthy();
    expect(page.textContent).not.toContain('Alex');
    vi.advanceTimersByTime(30_000);
    http.expectNone(path);
  });

  it('keeps queues closed past the scheduled start until another tutor starts the tutorial', () => {
    render({
      ...snapshot,
      started_at: null,
      starts_at: new Date(now + 2000).toISOString(),
      queue_open: false,
      participants: [me, colleague],
    });
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(page.textContent).toContain('Not started');
    expect(page.textContent).toContain('Queues are closed');
    expect(button('Start tutorial')).toBeDefined();
    vi.advanceTimersByTime(2000);
    render({...snapshot, participants: [me, colleague]});
    expect(page.textContent).toContain('In progress');
    expect(button('Start tutorial')).toBeUndefined();
  });

  it('starts once and refreshes the shared session', () => {
    render({...snapshot, started_at: null, queue_open: false});
    button('Start tutorial').click();
    fixture.detectChanges();
    expect(button('Starting…').disabled).toBe(true);
    http.expectOne({method: 'POST', url: `${path}/start`}).flush(snapshot);
    vi.advanceTimersByTime(0);
    render();
    expect(button('Start tutorial')).toBeUndefined();
    expect(page.textContent).toContain('Shared queue only');
  });

  it('requires joining the room before offering to start', () => {
    render({...snapshot, started_at: null, queue_open: false, participants: [colleague]});
    expect(button('Start tutorial')).toBeUndefined();
    expect(button('Enter room')).toBeDefined();
  });

  it('opens on schedule and expires locally even when the last poll failed', () => {
    render({
      ...snapshot,
      queue_open: false,
      starts_at: new Date(now + 2000).toISOString(),
      ends_at: new Date(now + 8000).toISOString(),
    });
    expect(page.textContent).toContain('Starts in');
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(page.textContent).toContain('In progress');
    expect(page.textContent).toContain('Shared queue only');
    vi.advanceTimersByTime(3000);
    fail();
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(page.textContent).toContain('Session ended');
    expect(button('Leave room')).toBeUndefined();
    expect(page.querySelector('mat-slide-toggle')).toBeNull();
    vi.advanceTimersByTime(30_000);
    http.expectNone(path);
  });

  it('keeps table selection and zoom while updating access with an unavailable background', () => {
    const table = {id: 4, room_table_id: 5, label: 'A', x: 0.3, y: 0.6, access: 'open'};
    const room = {...snapshot, room_id: 3, room_layout_id: 9, tables: [table]};
    render(room);
    http.expectOne(`${path}/layout`).flush(null, {status: 404, statusText: 'Missing'});
    fixture.detectChanges();
    expect(page.textContent).toContain('Could not load the room plan');
    page.querySelector('[aria-label="Table A"]').dispatchEvent(new MouseEvent('click'));
    fixture.detectChanges();
    http.expectOne(`${path}/allocations`).flush([]);
    page.querySelector<HTMLButtonElement>('[aria-label="Zoom in on table A"]').click();
    fixture.detectChanges();
    const canvas = fixture.debugElement.query(By.directive(PlanCanvasComponent)).componentInstance;
    const transform = canvas.viewTransform();
    expect(canvas.zoom()).toBeGreaterThan(1);
    vi.advanceTimersByTime(5000);
    render({...room, tables: [{...table, access: 'closed'}]});
    http.expectOne(`${path}/allocations`).flush([]);
    http.expectNone(`${path}/layout`);
    expect(page.textContent).toContain('Closed');
    expect(fixture.debugElement.query(By.directive(PlanCanvasComponent)).componentInstance).toBe(
      canvas,
    );
    expect(canvas.viewTransform()).toBe(transform);
  });

  it('finds current and allocated seats without displaying unseated students', () => {
    const tables = [
      {id: 4, label: 'A', x: 0.3, y: 0.6, access: 'assigned_only'},
      {id: 5, label: 'B', x: 0.7, y: 0.6, access: 'open'},
    ];
    render({...snapshot, tables});
    expect(page.textContent).toContain('Students in the room (0)');
    http.expectNone(`${path}/allocations`);
    const search = page.querySelector<HTMLInputElement>('input[type="search"]');
    search.value = '12';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    http.expectOne(`${path}/allocations`).flush([
      {project_id: 1, name: 'Kim', student_id: '123', table_id: 4, current_table_id: 5},
      {project_id: 2, name: 'Jo', student_id: '124', table_id: 4, current_table_id: null},
      {project_id: 3, name: 'Sam', student_id: '125', table_id: null, current_table_id: null},
    ]);
    fixture.detectChanges();
    expect(page.textContent).toContain('Kim');
    expect(page.textContent).toContain('Jo');
    expect(page.textContent).not.toContain('Sam');
    expect(page.textContent).toContain('Table B');
    expect(page.textContent).toContain('Allocated Table A');
    search.value = '';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.textContent).not.toContain('Kim');
  });

  it('shows each occupant once and removes a self-selected visit from the selected table', () => {
    render({...snapshot, tables: [{id: 4, label: 'A', x: 0.3, y: 0.6, access: 'open'}]});
    page.querySelector('[aria-label="Table A"]').dispatchEvent(new MouseEvent('click'));
    fixture.detectChanges();
    http.expectOne(`${path}/allocations`).flush([
      {project_id: 1, name: 'Kim', table_id: null, current_table_id: 4, current_visit_id: 9},
      {project_id: 2, name: 'Jo', table_id: 4, current_table_id: 4},
    ]);
    fixture.detectChanges();
    const panel = page.querySelector('f-table-management');
    expect(panel.querySelectorAll('li')).toHaveLength(2);
    expect(panel.textContent.match(/Checked in/g)).toHaveLength(2);
    panel.querySelector<HTMLButtonElement>('[aria-label="Remove Kim from Table A"]').click();
    const request = http.expectOne((req) => req.url === `${path}/tables/4/students/1`);
    expect(request.request.method).toBe('DELETE');
    expect(request.request.params.get('allocated')).toBe('false');
    expect(request.request.params.get('visit_id')).toBe('9');
    request.flush(null, {status: 204, statusText: 'No Content'});
  });

  it('hides the roster until searching and limits the results to ten students', () => {
    render({...snapshot, tables: [{id: 4, label: 'A', x: 0.3, y: 0.6, access: 'open'}]});
    page.querySelector('[aria-label="Table A"]').dispatchEvent(new MouseEvent('click'));
    fixture.detectChanges();
    http.expectOne(`${path}/allocations`).flush(
      Array.from({length: 200}, (_, index) => ({
        project_id: index + 1,
        name: `Student ${index}`,
        student_id: null,
        table_id: null,
        current_table_id: null,
      })),
    );
    fixture.detectChanges();
    const panel = page.querySelector('f-table-management');
    const search = panel.querySelector<HTMLInputElement>('input[type="search"]');
    const filter = (value: string) => {
      search.value = value;
      search.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    expect(panel.querySelectorAll('li button')).toHaveLength(0);
    filter('Student');
    expect(panel.querySelectorAll('li button')).toHaveLength(10);
    expect(panel.textContent).toContain('Showing 10 of 200 matches');
    filter('Student 19');
    expect(panel.querySelectorAll('li button')).toHaveLength(10);
    expect(panel.textContent).toContain('Showing 10 of 11 matches');
    filter('Student 199');
    expect(panel.querySelectorAll('li button')).toHaveLength(1);
    expect(panel.textContent).not.toContain('Refine your search');
    filter('  ');
    expect(panel.querySelectorAll('li button')).toHaveLength(0);
  });

  it('searches students and reassigns a seat without changing the current table', () => {
    const tables = [
      {id: 4, label: 'A', x: 0.3, y: 0.6, access: 'assigned_only'},
      {id: 5, label: 'B', x: 0.7, y: 0.6, access: 'open'},
    ];
    const room = {...snapshot, tables};
    const student = {
      project_id: 12,
      name: 'Kim',
      student_id: '123',
      table_id: 5,
      current_table_id: 5,
    };
    render(room);
    http.expectNone(`${path}/allocations`);
    page.querySelector('[aria-label="Table A"]').dispatchEvent(new MouseEvent('click'));
    fixture.detectChanges();
    http
      .expectOne(`${path}/allocations`)
      .flush([student, {...student, project_id: 13, name: 'Jo', student_id: '456'}]);
    fixture.detectChanges();
    const search = page.querySelector<HTMLInputElement>('input[type="search"]');
    search.value = '123';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const panel = page.querySelector('f-table-management');
    expect(panel.textContent).toContain('Kim');
    expect(panel.textContent).not.toContain('Jo');
    expect(panel.textContent).not.toContain('123');
    button('Reassign').click();
    const request = http.expectOne({method: 'PUT', url: `${path}/allocations/12`});
    expect(request.request.body).toEqual({table_id: 4, previous_table_id: 5});
    request.flush(null, {status: 204, statusText: 'No Content'});
    vi.advanceTimersByTime(0);
    render(room);
    http.expectOne(`${path}/allocations`).flush([{...student, table_id: 4}]);
    fixture.detectChanges();
    expect(panel.textContent).not.toContain('Allocated (');
    expect(panel.textContent).not.toContain('Checked in at Table');
    expect(panel.textContent).toContain('Checked in');
  });

  it('cancels the previous session on navigation and rejects a tutorial outside the unit', () => {
    const previous = http.expectOne(path);
    params.next(convertToParamMap({sessionId: '43'}));
    vi.advanceTimersByTime(0);
    expect(previous.cancelled).toBe(true);
    http.expectOne(`${API_URL}/tutorial_sessions/43`).flush({...snapshot, id: 43, tutorial_id: 99});
    fixture.detectChanges();
    expect(page.textContent).toContain('unavailable in this unit');
    vi.advanceTimersByTime(5000);
    http.expectNone(`${API_URL}/tutorial_sessions/43`);
  });
});
