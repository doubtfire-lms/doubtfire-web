import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ActivatedRoute, convertToParamMap, provideRouter} from '@angular/router';
import {of} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {TutorialRoomComponent} from './tutorial-room.component';

describe('TutorialRoomComponent', () => {
  const path = `${API_URL}/projects/9/tutorials/17/session`;
  const tutorial = {id: 17, abbreviation: 'LAB01', displayLocation: 'G01'};
  const project = {id: 9, unit: {code: 'FIT1000', tutorialFromId: () => tutorial}};
  const waiting = {
    status: 'waiting',
    starts_at: '2026-12-07T10:00:00Z',
    ends_at: '2026-12-07T11:00:00Z',
    can_check_in: false,
    current_table: null,
  };
  let fixture: ComponentFixture<TutorialRoomComponent>;
  let http: HttpTestingController;
  let page: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TutorialRoomComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            parent: {data: of({project})},
            paramMap: of(convertToParamMap({tutorialId: '17'})),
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
    const button = page.querySelector('button');
    expect(button?.textContent).toContain(label);
    button?.click();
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
    render({...waiting, status: 'ready', can_check_in: true});
    expect(page.textContent).toContain('Tutorial in progress');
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
