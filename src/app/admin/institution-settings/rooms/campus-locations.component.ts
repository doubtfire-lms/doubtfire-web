import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {finalize} from 'rxjs';
import {
  BuildingDetails,
  CampusBuilding,
  CampusLocationsService,
} from 'src/app/api/services/campus-locations.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {BuildingFormComponent} from './building-form.component';

@Component({
  selector: 'f-campus-locations',
  imports: [
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatTableModule,
    BuildingFormComponent,
  ],
  templateUrl: 'campus-locations.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampusLocationsComponent {
  private readonly api = inject(CampusLocationsService);
  private readonly alerts = inject(AlertService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly paginator = viewChild(MatPaginator);
  private readonly campusId = Number(this.route.snapshot.paramMap.get('campusId'));

  readonly campusName = signal('');
  readonly dataSource: MatTableDataSource<CampusBuilding> = new MatTableDataSource();
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly draft = signal<BuildingDetails | null>(null);
  readonly columns = ['code', 'name', 'address', 'options'];

  constructor() {
    this.dataSource.filterPredicate = ({code, full_name, address_line1, address_line2}, query) => {
      const searchable = [code, full_name, address_line1, address_line2].join(' ').toLowerCase();
      return query.split(/\s+/).every((term) => searchable.includes(term));
    };
    effect(() => {
      this.dataSource.paginator = this.paginator() ?? null;
    });

    this.api
      .getBuildings(this.campusId)
      .pipe(
        takeUntilDestroyed(),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: ({campus_name, buildings}) => {
          this.campusName.set(campus_name);
          this.dataSource.data = buildings;
        },
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to load campus locations.'),
      });
  }

  filterBuildings(value: string): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.paginator()?.firstPage();
  }

  createBuilding(): void {
    this.draft.set({code: '', full_name: '', address_line1: '', address_line2: ''});
  }

  openBuilding(id: number): void {
    void this.router.navigate([id], {relativeTo: this.route});
  }

  saveBuilding(details: BuildingDetails): void {
    this.busy.set(true);
    this.api
      .createBuilding(this.campusId, details)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.busy.set(false)),
      )
      .subscribe({
        next: ({id}) => this.openBuilding(id),
        error: (response) =>
          this.alerts.error(response.error?.error || 'Unable to create the building.'),
      });
  }
}
