import JSZip from 'jszip';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {HttpClient, provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {SimpleChange} from '@angular/core';
import {TestBed} from '@angular/core/testing';
import {MatDialog} from '@angular/material/dialog';
import {BehaviorSubject, firstValueFrom} from 'rxjs';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';
import {SubmissionFileUploadComponent} from './submission-file-upload.component';

const UPLOAD_URL = 'http://localhost/api/projects/1/task_def_id/2/submission';
const PREVIOUS_FILES_URL = 'http://localhost/api/projects/1/task_def_id/2/submission_files';

function makeFile(name: string, content = 'content'): File {
  return new File([content], name);
}

/** Private helpers the tests replace, so they don't depend on the network or Web Crypto. */
interface ComponentInternals {
  fingerprint: (file: Blob) => Promise<string | null>;
  downloadArchive: (url: string) => Promise<Blob>;
}

describe('SubmissionFileUploadComponent', () => {
  let httpMock: HttpTestingController;
  let component: SubmissionFileUploadComponent;
  let readyStates: boolean[];

  function build(
    options: {
      previousFiles?: Blob | Error;
      requireChangedFile?: boolean;
      files?: SubmissionFileUploadComponent['files'];
    } = {},
  ): SubmissionFileUploadComponent {
    const built = new SubmissionFileUploadComponent(
      TestBed.inject(HttpClient),
      TestBed.inject(DoubtfireConstants),
      TestBed.inject(MatDialog),
      TestBed.inject(FileDownloaderService),
    );
    built.files = options.files ?? {
      file0: {name: 'Worksheet', type: 'document'},
      file1: {name: 'list.cpp', type: 'code'},
      file2: {name: 'Study Notes', type: 'image'},
    };
    // Kept files count as Fix & Resubmit unless a test says otherwise.
    built.requireChangedFile = options.requireChangedFile ?? !!options.previousFiles;
    built.url = UPLOAD_URL;

    // A fingerprint based on the contents, so identical files match whatever their name.
    const internals = built as unknown as ComponentInternals;
    vi.spyOn(internals, 'fingerprint').mockImplementation(
      async (file: Blob) => `sha:${await file.text()}`,
    );

    if (options.previousFiles) {
      built.previousFilesUrl = PREVIOUS_FILES_URL;
      const previousFiles = options.previousFiles;
      vi.spyOn(internals, 'downloadArchive').mockImplementation(() =>
        previousFiles instanceof Error
          ? Promise.reject(previousFiles)
          : Promise.resolve(previousFiles),
      );
    }

    readyStates = [];
    built.isReadyChange.subscribe((ready) => readyStates.push(ready));
    built.ngOnInit();
    return built;
  }

  async function settle(): Promise<void> {
    // Each completed archive load or file check emits a readiness update.
    while (component.loadingPreviousFiles || component.isCheckingFiles) {
      await firstValueFrom(component.isReadyChange);
    }
  }

  async function fillAllRows(): Promise<void> {
    component.setFile(component.rows[0], makeFile('worksheet.pdf'));
    component.setFile(component.rows[1], makeFile('list.cpp'));
    component.setFile(component.rows[2], makeFile('notes.png'));
    await settle();
  }

  async function lastSubmissionZip(): Promise<Blob> {
    const zip = new JSZip();
    zip.file('42/000-Worksheet.pdf', 'old worksheet');
    zip.file('42/001-list.cpp', 'old list');
    zip.file('42/002-Study Notes.jpg', 'old notes');
    zip.file('42/__MACOSX/._001-list.cpp', 'hidden');
    return zip.generateAsync({type: 'blob'});
  }

  beforeEach(() => {
    vi.useFakeTimers();
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {provide: MatDialog, useValue: {open: vi.fn()}},
        {provide: FileDownloaderService, useValue: {downloadBlob: vi.fn()}},
        {
          provide: DoubtfireConstants,
          useValue: {ExternalName: new BehaviorSubject('OnTrack')},
        },
      ],
    });

    httpMock = TestBed.inject(HttpTestingController);
    component = build();
  });

  afterEach(() => {
    component.ngOnDestroy();
    httpMock.verify();
    vi.useRealTimers();
  });

  it('creates one row per upload requirement, in order', () => {
    expect(component.rows.map((row) => row.key)).toEqual(['file0', 'file1', 'file2']);
    expect(component.rows.map((row) => row.name)).toEqual(['Worksheet', 'list.cpp', 'Study Notes']);
    expect(component.rows[0].accept).toBe('.pdf,.ps,.docx');
    expect(component.selectedCount).toBe(0);
    expect(readyStates).toEqual([false]);
  });

  it('uses the right article in the drop hint', () => {
    expect(component.dropHint(component.rows[0])).toBe('Drop a PDF file here or click to choose');
    expect(component.dropHint(component.rows[2])).toBe(
      'Drop an image file here or click to choose',
    );
  });

  it('rejects a file with the wrong extension and keeps the row empty', () => {
    const row = component.rows[0];

    component.setFile(row, makeFile('notes.txt'));

    expect(row.file).toBeNull();
    expect(row.invalid).toBe(true);

    vi.advanceTimersByTime(5000);
    expect(row.invalid).toBe(false);
  });

  it('keeps the previous file when a replacement is invalid', () => {
    const row = component.rows[0];
    const original = makeFile('worksheet.pdf');

    component.setFile(row, original);
    component.setFile(row, makeFile('worksheet.exe'));

    expect(row.file).toBe(original);
    expect(row.invalid).toBe(true);
  });

  it('rejects a file over the size limit and keeps the row empty', () => {
    component.maxFileSize = 5;
    const row = component.rows[1];

    component.setFile(row, makeFile('list.cpp', 'more than five bytes'));

    expect(row.file).toBeNull();
    expect(row.invalid).toBe(true);
    expect(row.tooLarge).toBe(true);

    vi.advanceTimersByTime(5000);
    expect(row.invalid).toBe(false);
    expect(row.tooLarge).toBe(false);
  });

  it('only matches whole extensions', () => {
    const codeRow = component.rows[1];

    component.setFile(codeRow, makeFile('compiled.pyc'));

    expect(codeRow.file).toBeNull();
  });

  it('becomes ready once every row has a file, and not after one is removed', async () => {
    component.setFile(component.rows[0], makeFile('worksheet.pdf'));
    component.setFile(component.rows[1], makeFile('list.cpp'));
    await settle();
    expect(component.isReady).toBe(false);

    component.setFile(component.rows[2], makeFile('notes.png'));
    await settle();
    expect(component.isReady).toBe(true);
    expect(readyStates.at(-1)).toBe(true);

    component.removeFile(component.rows[1]);
    expect(component.isReady).toBe(false);
    expect(readyStates.at(-1)).toBe(false);
  });

  it('is not ready while a new file is still being checked', () => {
    component.setFile(component.rows[0], makeFile('worksheet.pdf'));
    component.setFile(component.rows[1], makeFile('list.cpp'));
    component.setFile(component.rows[2], makeFile('notes.png'));

    expect(component.isCheckingFiles).toBe(true);
    expect(component.isReady).toBe(false);
  });

  it('shows image previews and releases them when cleared', () => {
    const imageRow = component.rows[2];

    component.setFile(imageRow, makeFile('notes.png'));
    expect(imageRow.previewUrl).toBe('blob:preview');
    expect(component.thumbnailFor(imageRow)).toBe('image');

    component.clearAll();
    expect(imageRow.file).toBeNull();
    expect(imageRow.previewUrl).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
    expect(component.selectedCount).toBe(0);
  });

  it('uses a PDF icon for PDFs and an extension badge for other files', () => {
    component.setFile(component.rows[0], makeFile('worksheet.pdf'));
    component.setFile(component.rows[1], makeFile('list.cpp'));

    expect(component.thumbnailFor(component.rows[0])).toBe('pdf');
    expect(component.thumbnailFor(component.rows[1])).toBe('badge');
    expect(component.extensionLabel(component.rows[1].file)).toBe('cpp');
  });

  it('sends every file and the payload in one request, then reports success', async () => {
    const onBeforeUpload = vi.fn();
    const onSuccess = vi.fn();
    const onComplete = vi.fn();
    component.onBeforeUpload = onBeforeUpload;
    component.onSuccess = onSuccess;
    component.onComplete = onComplete;
    component.payload = {comment: 'Please check my tests', contributions: [{pts: 3}]};

    await fillAllRows();
    component.startUpload();

    expect(onBeforeUpload).toHaveBeenCalled();
    expect(component.isUploading).toBe(true);

    const request = httpMock.expectOne(UPLOAD_URL);
    expect(request.request.method).toBe('POST');
    const body = request.request.body as FormData;
    expect((body.get('file0') as File).name).toBe('worksheet.pdf');
    expect((body.get('file1') as File).name).toBe('list.cpp');
    expect((body.get('file2') as File).name).toBe('notes.png');
    expect(body.get('comment')).toBe('Please check my tests');
    expect(body.get('contributions')).toBe('[{"pts":3}]');

    request.flush(JSON.stringify({id: 5, project_id: 1, status: 'ready_for_feedback'}));
    vi.advanceTimersByTime(2000);

    expect(onSuccess).toHaveBeenCalledWith({id: 5, project_id: 1, status: 'ready_for_feedback'});
    expect(component.uploadingInfo.success).toBe(true);

    vi.advanceTimersByTime(2500);
    expect(onComplete).toHaveBeenCalled();
  });

  it('does not upload until every row has a file', () => {
    component.setFile(component.rows[0], makeFile('worksheet.pdf'));

    component.startUpload();

    expect(component.isUploading).toBe(false);
    httpMock.expectNone(UPLOAD_URL);
  });

  it('shows the server error when the upload fails', async () => {
    await fillAllRows();
    component.startUpload();

    httpMock.expectOne(UPLOAD_URL).flush(JSON.stringify({error: 'Submissions are closed'}), {
      status: 403,
      statusText: 'Forbidden',
    });
    vi.advanceTimersByTime(2000);

    expect(component.uploadingInfo.success).toBe(false);
    expect(component.uploadingInfo.error).toBe('Submissions are closed');
  });

  it('passes the support ID on when a network security service blocks the upload', async () => {
    const onRequestDenied = vi.fn();
    component.onRequestDenied = onRequestDenied;

    await fillAllRows();
    component.startUpload();

    httpMock
      .expectOne(UPLOAD_URL)
      .flush(
        '<html>Request Rejected. The requested URL was rejected. Your support ID is 12345</html>',
        {status: 403, statusText: 'Forbidden'},
      );
    vi.advanceTimersByTime(2000);

    expect(onRequestDenied).toHaveBeenCalledWith('12345');
    expect(component.uploadingInfo.success).toBe(false);
  });

  describe('keeping the previous version (Fix & Resubmit)', () => {
    // JSZip schedules its work on timers, so building and reading zips needs real ones.
    beforeEach(() => {
      vi.useRealTimers();
    });

    it('loads the archive when submission details arrive after opening', async () => {
      const internals = component as unknown as ComponentInternals;
      const download = vi
        .spyOn(internals, 'downloadArchive')
        .mockResolvedValue(await lastSubmissionZip());
      component.previousFilesUrl = PREVIOUS_FILES_URL;
      component.ngOnChanges({
        previousFilesUrl: new SimpleChange(undefined, PREVIOUS_FILES_URL, false),
      });
      await settle();

      expect(download).toHaveBeenCalledExactlyOnceWith(PREVIOUS_FILES_URL);
      expect(component.selectedCount).toBe(3);
    });

    it('fills each row with the matching file from the last submission', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: await lastSubmissionZip()});
      expect(component.loadingPreviousFiles).toBe(true);

      await settle();

      expect(component.rows.map((row) => row.file?.name)).toEqual([
        '000-Worksheet.pdf',
        '001-list.cpp',
        '002-Study Notes.jpg',
      ]);
      expect(component.rows.every((row) => row.fromLastSubmission)).toBe(true);
      expect(component.selectedCount).toBe(3);
    });

    it('stays blocked until at least one file differs from the last submission', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: await lastSubmissionZip()});
      await settle();

      expect(component.isReady).toBe(false);
      expect(component.showUnchangedMessage).toBe(true);

      component.setFile(component.rows[1], makeFile('list.cpp', 'fixed list'));
      await settle();

      expect(component.rows[1].fromLastSubmission).toBe(false);
      expect(component.showUnchangedMessage).toBe(false);
      expect(component.isReady).toBe(true);
      expect(readyStates.at(-1)).toBe(true);
    });

    it('treats re-adding an identical file as unchanged', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: await lastSubmissionZip()});
      await settle();

      component.setFile(component.rows[1], makeFile('my-list.cpp', 'old list'));
      await settle();

      expect(component.isReady).toBe(false);
      expect(component.showUnchangedMessage).toBe(true);
      expect(component.isSameAsLastSubmission(component.rows[1])).toBe(true);
      expect(component.isSameAsLastSubmission(component.rows[0])).toBe(false);

      component.setFile(component.rows[1], makeFile('my-list.cpp', 'fixed list'));
      await settle();
      expect(component.isSameAsLastSubmission(component.rows[1])).toBe(false);
    });

    it('lets the student undo removing or replacing a kept file', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: await lastSubmissionZip()});
      await settle();
      const imageRow = component.rows[2];
      const reportRow = component.rows[0];
      expect(component.canUndo(imageRow)).toBe(false);

      // Removes the image by mistake, then undoes it.
      component.removeFile(imageRow);
      expect(component.canUndo(imageRow)).toBe(true);
      component.undoRow(imageRow);
      expect(imageRow.file?.name).toBe('002-Study Notes.jpg');
      expect(imageRow.fromLastSubmission).toBe(true);
      expect(component.canUndo(imageRow)).toBe(false);

      // Replaces the report as the tutor asked; undo is offered but not needed.
      component.setFile(reportRow, makeFile('report-v2.pdf', 'fixed report'));
      await settle();
      expect(component.canUndo(reportRow)).toBe(true);
      expect(component.isReady).toBe(true);

      // Undoing the report puts the submission back to unchanged.
      component.undoRow(reportRow);
      expect(component.isReady).toBe(false);
      expect(component.showUnchangedMessage).toBe(true);
    });

    it('lets unchanged kept files be submitted when a change is not required', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: await lastSubmissionZip(), requireChangedFile: false});
      await settle();

      expect(component.selectedCount).toBe(3);
      expect(component.showUnchangedMessage).toBe(false);
      expect(component.isReady).toBe(true);
    });

    it.each([
      {
        reason: 'the number of upload requirements has changed',
        files: {'000-Worksheet.pdf': 'old worksheet', '001-list.cpp': 'old list'},
      },
      {
        // Same number of files, but the second (a PDF) now lines up with the code requirement.
        reason: 'a kept file no longer fits its row because requirements shifted',
        files: {
          '000-Worksheet.pdf': 'old worksheet',
          '001-Report.pdf': 'old report',
          '002-Study Notes.jpg': 'old notes',
        },
      },
    ])('starts empty when $reason', async ({files}) => {
      const zip = new JSZip();
      Object.entries(files).forEach(([name, content]) => zip.file(`42/${name}`, content));
      component.ngOnDestroy();
      component = build({previousFiles: await zip.generateAsync({type: 'blob'})});
      await settle();

      expect(component.requirementsChanged).toBe(true);
      expect(component.selectedCount).toBe(0);
    });

    it('still knows the submitted file when the student picks one while loading', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: await lastSubmissionZip()});

      // Picked before the last submission has finished loading, with identical contents
      component.setFile(component.rows[1], makeFile('my-list.cpp', 'old list'));
      await settle();

      expect(component.rows[1].file?.name).toBe('my-list.cpp');
      expect(component.rows[1].fromLastSubmission).toBe(false);
      expect(component.isSameAsLastSubmission(component.rows[1])).toBe(true);
      expect(component.canUndo(component.rows[1])).toBe(true);
      expect(component.isReady).toBe(false);
      expect(component.showUnchangedMessage).toBe(true);
    });

    it('restores the .tar.gz name of an archive stored as .gz', async () => {
      const zip = new JSZip();
      zip.file('42/000-Program.gz', 'old archive');
      zip.file('42/001-Report.pdf', 'old report');
      component.ngOnDestroy();
      component = build({
        previousFiles: await zip.generateAsync({type: 'blob'}),
        files: {
          file0: {name: 'Program', type: 'zip'},
          file1: {name: 'Report', type: 'document'},
        },
      });
      await settle();

      expect(component.rows[0].file?.name).toBe('000-Program.tar.gz');
      expect(component.rows[0].fromLastSubmission).toBe(true);
      expect(component.selectedCount).toBe(2);
    });

    it('starts with empty rows when there is no previous submission', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: new Blob(['%PDF-1.4 FileNotFound'])});
      await settle();

      expect(component.selectedCount).toBe(0);
      expect(component.previousFilesFailed).toBe(false);

      await fillAllRows();
      expect(component.isReady).toBe(true);
    });

    it('lets the student choose files again when the last submission cannot load', async () => {
      component.ngOnDestroy();
      component = build({previousFiles: new Error('network down')});
      await settle();

      expect(component.previousFilesFailed).toBe(true);
      expect(component.selectedCount).toBe(0);

      await fillAllRows();
      expect(component.isReady).toBe(true);
    });
  });
});
