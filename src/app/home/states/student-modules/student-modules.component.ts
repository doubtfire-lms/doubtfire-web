import {ChangeDetectionStrategy, Component, DestroyRef, Input, OnInit, inject} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {StudentLearningModule} from 'src/app/api/models/student-learning-module';
import {StudentLearningModuleService} from 'src/app/api/services/student-learning-module.service';
import {GlobalStateService, ViewType} from 'src/app/projects/states/index/global-state.service';

@Component({
  selector: 'f-student-modules',
  templateUrl: './student-modules.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class StudentModulesComponent implements OnInit {
  @Input() embedded = false;

  private readonly destroyRef = inject(DestroyRef);

  public modules: StudentLearningModule[] = [];
  public loading = true;
  public loadFailed = false;

  constructor(
    private moduleService: StudentLearningModuleService,
    private globalState: GlobalStateService,
  ) {}

  public ngOnInit(): void {
    if (!this.embedded) {
      this.globalState.showHeader();
      this.globalState.setView(ViewType.OTHER);
    }

    this.moduleService
      .query()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (modules) => {
          this.modules = modules;
          this.loading = false;
        },
        error: () => {
          this.loadFailed = true;
          this.loading = false;
        },
      });
  }
}
