import {beforeEach, describe, expect, it} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {Unit} from 'src/app/api/models/unit';
import API_URL from 'src/app/config/constants/apiUrl';
import {ProgramInboxComponent} from './program-inbox.component';

describe('Program inbox', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ProgramInboxComponent],
      providers: [provideRouter([]), provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
  });

  it('opens the original Unit task and filters by shared definition and group', () => {
    const fixture = TestBed.createComponent(ProgramInboxComponent);
    const unit = new Unit();
    unit.id = 12;
    unit.name = 'Studio';
    fixture.componentRef.setInput('unit', unit);
    fixture.detectChanges();

    const http = TestBed.inject(HttpTestingController);
    const shared = {
      source_id: 29,
      abbreviation: 'D1',
      task_name: 'Studio log',
      student_id: 14,
      student_name: 'Alex Doe',
      status: 'ready_for_feedback',
      groups: ['Team · Elm'],
    };
    http
      .expectOne((request) => request.url === API_URL + '/programs/12/inbox')
      .flush([
        {...shared, id: 1, unit_id: 21, unit_code: 'ST1', task_definition_id: 41},
        {...shared, id: 2, unit_id: 22, unit_code: 'ST2', task_definition_id: 42, groups: []},
        {
          ...shared,
          id: 3,
          unit_id: 21,
          unit_code: 'ST1',
          task_definition_id: 43,
          source_id: null,
          abbreviation: 'W1',
        },
      ]);
    fixture.detectChanges();
    const inbox = fixture.componentInstance;
    expect(inbox.definitions).toHaveLength(2);
    expect(inbox.visible).toHaveLength(3);
    inbox.task = 'program-29';
    inbox.filter();
    expect(inbox.visible.map((item) => item.id)).toEqual([1, 2]);
    inbox.group = 'Team · Elm';
    inbox.filter();
    fixture.detectChanges();
    const links = fixture.nativeElement.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toContain('/units/21/tasks/inbox');
    expect(links[0].getAttribute('href')).toContain('studentId=14');
    expect(links[0].getAttribute('href')).toContain('taskDefAbbr=D1');
    http.verify();
  });
});
