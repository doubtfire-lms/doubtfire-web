import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {DoubtfireConstants} from './doubtfire-constants';

describe('DoubtfireConstants', () => {
  let constants: DoubtfireConstants;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    constants = TestBed.inject(DoubtfireConstants);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock
      .expectOne(`${constants.API_URL}/auth/signout_url`)
      .flush({auth_signout_url: '/sign_out'});
    httpMock.verify();
  });

  it('loads settings from the API', () => {
    httpMock.expectOne(`${constants.API_URL}/settings`).flush({
      externalName: 'OnTrack',
      hasLogo: true,
      logoUrl: '/institution-logo.png',
      logoLinkUrl: '/',
      overseerEnabled: true,
      tiiEnabled: true,
      d2lEnabled: true,
      ltiEnabled: true,
      maxSubmissionFileSize: 1000,
    });

    expect(constants.ExternalName.value).toBe('OnTrack');
    expect(constants.IsOverseerEnabled.value).toBe(true);
    expect(constants.LogoSettings.value.hasLogo).toBe(true);
    expect(constants.MaxSubmissionFileSize.value).toBe(1000);
  });

  it('uses safe defaults when the settings response body is null', () => {
    httpMock.expectOne(`${constants.API_URL}/settings`).flush(null);

    expect(constants.ExternalName.value).toBe('OnTrack');
    expect(constants.IsOverseerEnabled.value).toBe(false);
    expect(constants.IsTiiEnabled.value).toBe(false);
    expect(constants.IsD2LEnabled.value).toBe(false);
    expect(constants.IsLtiEnabled.value).toBe(false);
    expect(constants.LogoSettings.value.hasLogo).toBe(false);
    expect(constants.MaxSubmissionFileSize.value).toBeNull();
  });
});
