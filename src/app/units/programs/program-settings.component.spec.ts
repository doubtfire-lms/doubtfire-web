import {describe, expect, it, vi} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {provideRouter} from '@angular/router';
import {Unit} from 'src/app/api/models/unit';
import {UnitService} from 'src/app/api/services/unit.service';
import {AlertService} from 'src/app/common/services/alert.service';
import API_URL from 'src/app/config/constants/apiUrl';
import {ProgramSettingsComponent} from './program-settings.component';

describe('Program settings', () => {
  it('promotes a Unit, displays link conflicts, and requires confirmation to unlink', () => {
    TestBed.configureTestingModule({
      imports: [ProgramSettingsComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        {provide: UnitService, useValue: {cache: new Map()}},
        {provide: AlertService, useValue: {success: vi.fn()}},
      ],
    });
    const fixture = TestBed.createComponent(ProgramSettingsComponent);
    const http = TestBed.inject(HttpTestingController);
    const unit = new Unit();
    unit.id = 8;
    unit.code = 'STU';
    const endpoint = API_URL + '/programs/8';
    const child = {id: 21, code: 'ST1', name: 'Studio A', start_date: '2027-03-01'};
    const settings = {
      id: 8,
      definition: {id: 7, name: 'Studio'},
      children: [],
      available: [child],
      rules: [],
    };
    const click = (label: string) => {
      const buttons = Array.from<HTMLButtonElement>(
        fixture.nativeElement.querySelectorAll('button'),
      );
      buttons.find((button) => button.textContent.trim() === label)!.click();
      fixture.detectChanges();
    };
    fixture.componentRef.setInput('unit', unit);
    fixture.detectChanges();
    http.expectOne({method: 'GET', url: endpoint}).flush({id: 8});
    fixture.detectChanges();
    click('Make this Unit a Program');
    http.expectOne({method: 'POST', url: endpoint}).flush(settings);
    fixture.detectChanges();
    expect(unit.programDefinitionId).toBe(7);
    fixture.componentInstance.childId = 21;
    fixture.detectChanges();
    click('Link Unit');
    const url = endpoint + '/children/21';
    http
      .expectOne({method: 'POST', url})
      .flush({error: 'Rename task D1'}, {status: 400, statusText: 'Bad Request'});
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Rename task D1');
    click('Link Unit');
    http.expectOne({method: 'POST', url}).flush({...settings, available: [], children: [child]});
    fixture.detectChanges();
    click('Unlink');
    http.expectNone({method: 'DELETE', url});
    expect(fixture.nativeElement.textContent).toContain('Staff keep');
    click('Confirm unlink');
    http.expectOne({method: 'DELETE', url}).flush(settings);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No linked Units');
    http.verify();
  });
});
