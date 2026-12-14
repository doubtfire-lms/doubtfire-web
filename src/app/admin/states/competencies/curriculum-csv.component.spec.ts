import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {CsvResultModalService} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {CsvUploadModalService} from 'src/app/common/modals/csv-upload-modal/csv-upload-modal.service';
import API_URL from 'src/app/config/constants/apiUrl';
import {CurriculumCsvComponent} from './curriculum-csv.component';

describe('CurriculumCsvComponent', () => {
  let component: CurriculumCsvComponent;
  const downloadFile = vi.fn();
  const upload = vi.fn<CsvUploadModalService['show']>();
  const showResults = vi.fn();
  const onImport = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [CurriculumCsvComponent],
      providers: [
        {provide: FileDownloaderService, useValue: {downloadFile}},
        {provide: CsvUploadModalService, useValue: {show: upload}},
        {provide: CsvResultModalService, useValue: {show: showResults}},
      ],
    });
    component = TestBed.createComponent(CurriculumCsvComponent).componentInstance;
    component.label = 'SFIA';
    component.path = 'skill_frameworks/42';
    component.instructions = 'Edit descriptions.';
    component.imported.subscribe(onImport);
  });

  it('downloads and uploads the selected framework and refreshes after a change', () => {
    const url = `${API_URL}/skill_frameworks/42/csv`;
    component.download();
    expect(downloadFile).toHaveBeenCalledWith(url, 'SFIA.csv');
    component.upload();
    const [, , files, destination, handleResult] = upload.mock.calls[0];
    expect(files.file.type).toBe('csv');
    expect(destination).toBe(url);

    const result = {success: [{row: {rank: 2}}]};
    handleResult(result);
    expect(showResults).toHaveBeenCalledWith('SFIA import results', result, 'Import complete');
    expect(onImport).toHaveBeenCalledTimes(1);
  });

  it('reports a rejected curriculum file without discarding editor state', () => {
    component.path = 'courses';
    component.label = 'Courses and units';
    component.upload();
    const [, , , destination, handleResult] = upload.mock.calls[0];
    expect(destination).toBe(`${API_URL}/courses/csv`);
    const result = {errors: [{row: {row: 2}, message: 'Invalid rank'}]};
    handleResult(result);
    expect(showResults).toHaveBeenCalledWith(
      'Courses and units import results',
      result,
      'No changes saved',
    );
    expect(onImport).not.toHaveBeenCalled();
  });
});
