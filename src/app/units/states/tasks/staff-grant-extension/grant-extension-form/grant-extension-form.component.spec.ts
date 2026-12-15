import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatSnackBar} from '@angular/material/snack-bar';
import {of} from 'rxjs';
import {ProjectService, Unit, UnitService} from 'src/app/api/models/doubtfire-model';
import {SidekiqJobService} from 'src/app/api/services/sidekiq-job.service';
import {CsvResultModalService} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {SidekiqProgressModalService} from 'src/app/common/modals/sidekiq-progress-modal/sidekiq-progress-modal.service';
import {StaffGrantExtensionFormComponent} from './grant-extension-form.component';

describe('StaffGrantExtensionFormComponent', () => {
  let component: StaffGrantExtensionFormComponent;
  let fixture: ComponentFixture<StaffGrantExtensionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffGrantExtensionFormComponent],
      providers: [
        {provide: UnitService, useValue: {}},
        {provide: ProjectService, useValue: {loadStudents: () => of([])}},
        {provide: MatSnackBar, useValue: {}},
        {provide: CsvResultModalService, useValue: {}},
        {provide: SidekiqProgressModalService, useValue: {}},
        {provide: SidekiqJobService, useValue: {}},
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StaffGrantExtensionFormComponent);
    component = fixture.componentInstance;
    component.unit = Object.assign(new Unit(), {id: 1});
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
