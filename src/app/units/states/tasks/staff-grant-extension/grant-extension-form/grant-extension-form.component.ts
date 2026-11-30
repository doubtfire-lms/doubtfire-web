import {CommonModule} from '@angular/common';
import {ChangeDetectorRef, Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatSliderModule} from '@angular/material/slider';
import {MatSnackBar} from '@angular/material/snack-bar';
import {finalize} from 'rxjs/operators';
import {Project, ProjectService, Unit, UnitService} from 'src/app/api/models/doubtfire-model';
import {SidekiqJob} from 'src/app/api/models/sidekiq-job';
import {
  CsvResult,
  CsvResultModalService,
} from 'src/app/common/modals/csv-result-modal/csv-result-modal.service';
import {SidekiqProgressModalService} from 'src/app/common/modals/sidekiq-progress-modal/sidekiq-progress-modal.service';

@Component({
  selector: 'f-staff-grant-extension-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatSliderModule,
    MatButtonModule,
    FormsModule,
    MatCheckboxModule,
  ],
  templateUrl: './grant-extension-form.component.html',
})
export class StaffGrantExtensionFormComponent implements OnInit {
  grantExtensionForm!: FormGroup;
  isSubmitting = false;
  searchQuery = '';
  selectedProjectIds: number[] = [];

  @Input({required: true}) unit!: Unit;
  @Input() taskDefinitionId!: number;
  @Input() students: Project[] = [];
  filteredStudents: Project[] = [];

  constructor(
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private unitService: UnitService,
    private projectService: ProjectService,
    private csvResultModal: CsvResultModalService,
    private sidekiqProgressModal: SidekiqProgressModalService,
    private changeDetectorRef: ChangeDetectorRef,
  ) {}

  // Load students for the unit
  private loadUnitStudents(): void {
    if (!this.unit) {
      return;
    }

    this.projectService.loadStudents(this.unit).subscribe({
      next: (projects) => {
        this.students = (projects ?? []).filter((project) => project.enrolled);
        this.filterStudents();
        this.changeDetectorRef.markForCheck();
      },
      error: () => {
        this.students = [];
        this.filterStudents();
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  // Initialize the reactive form with validators for each field
  ngOnInit(): void {
    this.grantExtensionForm = this.fb.group({
      students: [[], Validators.required],
      extension: [1, [Validators.required, Validators.min(1)]],
      reason: ['', [Validators.required, Validators.maxLength(300)]],
    });

    this.students = (this.students ?? []).filter((project) => project.enrolled);
    this.filteredStudents = this.students;

    if (!this.students.length) {
      this.loadUnitStudents();
    }
  }

  // Filters students based on search query
  filterStudents(): void {
    const searchQuery = this.searchQuery.trim().toLowerCase();
    if (!searchQuery) {
      this.filteredStudents = this.students;
    } else {
      this.filteredStudents = this.students.filter((student) => student.matches(searchQuery));
    }
  }

  // Toggle student selection
  toggleStudent(projectId: number): void {
    const index = this.selectedProjectIds.indexOf(projectId);
    if (index > -1) {
      this.selectedProjectIds.splice(index, 1);
    } else {
      this.selectedProjectIds.push(projectId);
    }
    this.updateFormStudents();
  }

  // Check if student is selected
  isStudentSelected(projectId: number): boolean {
    return this.selectedProjectIds.includes(projectId);
  }

  get allFilteredSelected(): boolean {
    return (
      this.filteredStudents.length > 0 &&
      this.filteredStudents.every((student) => this.isStudentSelected(student.id))
    );
  }

  // Toggle select all students
  toggleSelectAll(): void {
    const filteredIds = this.filteredStudents.map((student) => student.id);
    if (this.allFilteredSelected) {
      this.selectedProjectIds = this.selectedProjectIds.filter((id) => !filteredIds.includes(id));
    } else {
      this.selectedProjectIds = [...new Set([...this.selectedProjectIds, ...filteredIds])];
    }
    this.updateFormStudents();
  }

  // Update form control with selected students
  updateFormStudents(): void {
    this.grantExtensionForm.patchValue({
      students: this.selectedProjectIds,
    });
  }

  // Submit the form
  submitForm(): void {
    // Mark all form controls as touched to trigger validation display
    this.markFormGroupTouched();

    if (this.grantExtensionForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;

      const formData = this.grantExtensionForm.value;

      // Create the payload for the extension service
      const payload = {
        project_ids: this.selectedProjectIds,
        task_definition_id: this.taskDefinitionId,
        weeks_requested: formData.extension,
        comment: formData.reason,
      };

      // Submit the extension request
      this.unitService
        .grantExtension(this.unit, payload)
        .pipe(
          finalize(() => {
            this.isSubmitting = false;
          }), // added this: always unset submitting flag
        )
        .subscribe({
          next: (job: SidekiqJob) => {
            this.showGrantJob(job);
            this.resetForm();
          },
          error: (message: string) => {
            this.snackBar.open(message || 'Error granting extensions. Please try again.', 'Close', {
              duration: 7000,
              horizontalPosition: 'center',
              verticalPosition: 'top',
              panelClass: ['error-snackbar'],
            });
          },
        });
    } else {
      // Show validation error message
      this.snackBar.open('Please fill in all required fields correctly.', 'Close', {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        panelClass: ['error-snackbar'],
      });
    }
  }

  private showGrantJob(job: SidekiqJob): void {
    this.sidekiqProgressModal.show(`Granting Extensions: ${this.unit.code}`, job.id).subscribe({
      next: (completedJob) => {
        const result = JSON.parse(completedJob.result) as CsvResult;
        this.csvResultModal.show('Task Extension Results', result, 'Extensions processed');
      },
      error: (error) => console.error(error),
    });
  }

  // Mark all form controls as touched to trigger validation display
  private markFormGroupTouched(): void {
    Object.keys(this.grantExtensionForm.controls).forEach((key) => {
      const control = this.grantExtensionForm.get(key);
      control?.markAsTouched();
    });
  }

  // Reset the form
  resetForm(): void {
    this.grantExtensionForm.reset({
      students: [],
      extension: 1,
      reason: '',
    });
    this.selectedProjectIds = [];
    this.searchQuery = '';
    this.filteredStudents = this.students;
  }
}
