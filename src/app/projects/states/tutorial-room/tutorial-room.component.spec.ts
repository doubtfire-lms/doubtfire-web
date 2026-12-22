import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ActivatedRoute, convertToParamMap, provideRouter} from '@angular/router';
import {of} from 'rxjs';
import {TutorialRemindersService} from 'src/app/common/tutorial-timetable/tutorial-reminders.service';
import API_URL from 'src/app/config/constants/apiUrl';
import {TutorialRoomComponent} from './tutorial-room.component';

describe('TutorialRoomComponent', () => {
  const path = `${API_URL}/projects/9/tutorials/17/session`;
  const tutorial = {id: 17, abbreviation: 'LAB01', displayLocation: 'G01'};
  const project = {id: 9, unit: {code: 'FIT1000', tutorialFromId: () => tutorial}};
  const refresh = vi.fn();
  const waiting = {
    status: 'waiting',
    starts_at: '2026-12-07T10:00:00Z',
    ends_at: '2026-12-07T11:00:00Z',
    can_check_in: false,
    allocated_table: null,
    current_table: null,
  };
  const ready = {...waiting, status: 'ready', can_check_in: true};
  const table = {id: 3, label: 'A1'};
  const checkedIn = {
    ...waiting,
    status: 'checked_in',
    current_table: table,
    current_visit_id: 8,
    checked_in_at: '2026-12-07T10:04:00Z',
    can_change_table: true,
  };
  let fixture: ComponentFixture<TutorialRoomComponent>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [TutorialRoomComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        {
          provide: TutorialRemindersService,
          useValue: {rooms: () => [{tutorial: {id: 17, projectId: 9}}], refresh},
        },
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {data: of({project})},
            paramMap: of(convertToParamMap({tutorialId: '17'})),
            queryParamMap: of(convertToParamMap({})),
          },
        },
      ],
    }).compileComponents();
    vi.useFakeTimers();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TutorialRoomComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    http.verify();
  });

  function render(session: object = waiting): void {
    http.expectOne({method: 'GET', url: path}).flush(session);
    fixture.detectChanges();
  }

  function clickButton(label: string): void {
    const button = Array.from(page.querySelectorAll('button')).find((item) =>
      item.textContent.includes(label),
    );
    expect(button?.textContent).toContain(label);
    button?.click();
    fixture.detectChanges();
  }

  async function enterLabel(label: string): Promise<void> {
    await Promise.resolve();
    const input = page.querySelector('input')!;
    input.value = label;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('only requests updated session details when the student refreshes', () => {
    render();
    expect(page.textContent).toContain('FIT1000 · LAB01');
    expect(page.textContent).toContain('G01');
    expect(page.textContent).toContain('Waiting for your tutor');
    vi.advanceTimersByTime(30_000);
    http.expectNone(path);

    clickButton('Refresh status');
    render(ready);
    expect(page.textContent).toContain('Check into your table');
  });

  it('requires manual confirmation and uses the returned table without an extra lookup', async () => {
    render({...ready, allocated_table: table});
    expect(page.textContent).toContain('Table A1');
    expect(page.querySelector('input')?.value).toBe('');
    expect(page.querySelector('button')?.disabled).toBe(true);
    await enterLabel(' a1 ');
    clickButton('Confirm check-in');
    expect(page.querySelector('button')?.disabled).toBe(true);
    const request = http.expectOne({method: 'POST', url: `${path}/check_in`});
    expect(request.request.body).toEqual({table_label: 'a1', expected_table_id: 3});
    request.flush({...ready, status: 'checked_in', current_table: table, can_check_in: false});
    fixture.detectChanges();
    expect(page.textContent).toContain("You're checked in");
    expect(page.textContent).toContain('Table A1');
    expect(page.querySelector('input')).toBeNull();
  });

  it('restores the checked-in room at the allocated table', () => {
    render({...checkedIn, allocated_table: table, can_change_table: false});
    expect(page.textContent).toContain('In session');
    expect(page.textContent).toContain('Checked in at');
    expect(page.textContent).not.toContain('Change table');
    expect(page.textContent).toContain('Table A1');
    expect(refresh).toHaveBeenCalled();
  });

  it('uses the current visit to change tables and shows the new table', async () => {
    render(checkedIn);
    clickButton('Change table');
    await enterLabel('B2');
    clickButton('Confirm table change');
    const request = http.expectOne(`${path}/check_in`);
    expect(request.request.body).toEqual({
      table_label: 'B2',
      expected_table_id: null,
      expected_visit_id: 8,
    });
    request.flush({...checkedIn, current_table: {id: 4, label: 'B2'}, current_visit_id: 9});
    fixture.detectChanges();
    expect(page.textContent).toContain('Table B2');
    expect(page.querySelector('input')).toBeNull();
  });

  it('lets an unallocated student correct a rejected label', async () => {
    render(ready);
    await enterLabel('4');
    clickButton('Check in');
    const request = http.expectOne(`${path}/check_in`);
    expect(request.request.body).toEqual({table_label: '4', expected_table_id: null});
    request.flush(
      {error: 'This table is currently closed.', session: ready},
      {status: 400, statusText: 'Bad Request'},
    );
    fixture.detectChanges();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain(
      'This table is currently closed.',
    );
    await enterLabel('A1');
    clickButton('Check in');
    http
      .expectOne(`${path}/check_in`)
      .flush({...ready, status: 'checked_in', current_table: table});
    fixture.detectChanges();
    expect(page.textContent).toContain('Table A1');
  });

  it('clears the old label and shows a changed allocation for confirmation', async () => {
    render(ready);
    await enterLabel('4');
    clickButton('Check in');
    http
      .expectOne(`${path}/check_in`)
      .flush(
        {error: 'Your table allocation has changed.', session: {...ready, allocated_table: table}},
        {status: 409, statusText: 'Conflict'},
      );
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();
    expect(page.textContent).toContain('Your table allocation has changed.');
    expect(page.textContent).toContain('Table A1');
    expect(page.querySelector('input')?.value).toBe('');
    expect(page.querySelector('button')?.disabled).toBe(true);
  });

  it('allows a manual retry and hides refresh once the tutorial has ended', () => {
    render();
    clickButton('Refresh status');
    http.expectOne(path).flush(null, {status: 503, statusText: 'Unavailable'});
    fixture.detectChanges();
    vi.advanceTimersByTime(30_000);
    http.expectNone(path);

    clickButton('Try again');
    render({...waiting, status: 'ended'});
    expect(page.textContent).toContain('This tutorial has ended');
    expect(page.querySelector('button')).toBeNull();
  });

  it('does not offer a retry when access is revoked', () => {
    render();
    clickButton('Refresh status');
    http.expectOne(path).flush(null, {status: 403, statusText: 'Forbidden'});
    fixture.detectChanges();
    expect(page.textContent).toContain('You do not have access');
    expect(page.querySelector('button')).toBeNull();
  });
});
