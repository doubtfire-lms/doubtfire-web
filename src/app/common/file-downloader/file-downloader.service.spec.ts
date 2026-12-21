import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {AlertService} from '../services/alert.service';
import {FileDownloaderService} from './file-downloader.service';

describe('FileDownloaderService.downloadNativeFile', () => {
  const url = '/api/submission/unit/42/portfolio';
  const accessUrl = `${url}/access`;
  let http: HttpTestingController;
  let downloader: FileDownloaderService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: AlertService, useValue: {error: vi.fn()}},
      ],
    });
    http = TestBed.inject(HttpTestingController);
    downloader = TestBed.inject(FileDownloaderService);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    http.verify();
  });

  it('sends the CSRF token to the matching access URL before starting the download', () => {
    downloader.downloadNativeFile(url);
    http.expectOne({method: 'GET', url: accessUrl}).flush({csrf_token: 'download-token'});

    const access = http.expectOne({method: 'POST', url: accessUrl});
    expect(access.request.headers.get('X-CSRF-Token')).toBe('download-token');
    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();

    access.flush(null, {status: 204, statusText: 'No Content'});
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalledOnce();
  });

  it('stops if the token request fails', () => {
    downloader.downloadNativeFile(url);
    http
      .expectOne({method: 'GET', url: accessUrl})
      .flush(null, {status: 401, statusText: 'Unauthorized'});

    http.expectNone({method: 'POST', url: accessUrl});
    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
    expect(TestBed.inject(AlertService).error).toHaveBeenCalledOnce();
  });

  it('does not start the download if Rails rejects the authorization POST', () => {
    downloader.downloadNativeFile(url);
    http.expectOne({method: 'GET', url: accessUrl}).flush({csrf_token: 'download-token'});
    http
      .expectOne({method: 'POST', url: accessUrl})
      .flush(null, {status: 422, statusText: 'Unprocessable Content'});

    expect(HTMLAnchorElement.prototype.click).not.toHaveBeenCalled();
    expect(TestBed.inject(AlertService).error).toHaveBeenCalledOnce();
  });
});
