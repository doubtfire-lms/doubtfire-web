import {Component, EventEmitter, Input, Output, inject} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {
  CsvResult,
  CsvResultModalService,
} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {CsvUploadModalService} from 'src/app/common/modals/csv-upload-modal/csv-upload-modal.service';
import API_URL from 'src/app/config/constants/apiUrl';

@Component({
  selector: 'f-curriculum-csv',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './curriculum-csv.component.html',
})
export class CurriculumCsvComponent {
  @Input({required: true}) path: string;
  @Input({required: true}) label: string;
  @Input({required: true}) instructions: string;
  @Output() imported: EventEmitter<void> = new EventEmitter();

  private readonly downloader = inject(FileDownloaderService);
  private readonly uploader = inject(CsvUploadModalService);
  private readonly results = inject(CsvResultModalService);

  download(): void {
    this.downloader.downloadFile(`${API_URL}/${this.path}/csv`, `${this.label}.csv`);
  }

  upload(): void {
    const label = this.label;
    this.uploader.show(
      `Import ${label} CSV`,
      `${this.instructions} Blank cells keep existing values. Omitted rows are kept. If any row is invalid, no changes are saved.`,
      {file: {name: `${label} CSV`, type: 'csv'}},
      `${API_URL}/${this.path}/csv`,
      (result: CsvResult) => {
        this.results.show(
          `${label} import results`,
          result,
          result.errors?.length ? 'No changes saved' : 'Import complete',
        );
        if (result.success?.length) {
          this.imported.emit();
        }
      },
    );
  }
}
