import {ChangeDetectionStrategy, Component, OnDestroy, OnInit} from '@angular/core';
import {Sort} from '@angular/material/sort';
import {Subject, Subscription, debounceTime, distinctUntilChanged} from 'rxjs';
import {TiiAction} from 'src/app/api/models/doubtfire-model';
import {
  TiiActionSearchQuery,
  TiiActionService,
  TiiActionSortField,
} from 'src/app/api/services/tii-action.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {PagedList} from 'src/app/common/services/paged-list';

@Component({
  selector: 'f-tii-action-log',
  templateUrl: './tii-action-log.component.html',
  styleUrls: ['./tii-action-log.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TiiActionLogComponent implements OnInit, OnDestroy {
  public readonly actionsPage: PagedList<TiiAction, TiiActionSearchQuery>;
  public readonly skeletonRows = Array.from({length: 6}, (_, index) => index);
  public readonly columns: string[] = [
    'type',
    'lastRun',
    'retries',
    'retry',
    'errorMessage',
    'tiiActionTools',
  ];
  public filter = '';
  public selectedTaskDefinition: TiiAction | null = null;

  private readonly filter$: Subject<string> = new Subject();
  private filterSubscription?: Subscription;

  constructor(
    private readonly tiiActionService: TiiActionService,
    private readonly alertService: AlertService,
  ) {
    this.actionsPage = new PagedList((query) => this.tiiActionService.getActionsPage(query), {
      page: 1,
      perPage: 25,
      sort: 'updated_at',
      direction: 'desc',
    });
  }

  ngOnInit(): void {
    this.filterSubscription = this.filter$
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((query) => this.actionsPage.updateQuery({query}, true));
    this.actionsPage.reload();
  }

  ngOnDestroy(): void {
    this.filterSubscription?.unsubscribe();
    this.actionsPage.destroy();
  }

  public sortData(sort: Sort): void {
    const sortableFields: Record<string, TiiActionSortField> = {
      type: 'type',
      lastRun: 'last_run',
      retries: 'retries',
      complete: 'complete',
    };
    const field = sortableFields[sort.active];
    if (sort.direction && !field) {
      return;
    }

    this.actionsPage.updateQuery(
      sort.direction
        ? {sort: field, direction: sort.direction}
        : {sort: 'updated_at', direction: 'desc'},
      true,
    );
  }

  public applyFilter(filterValue: string): void {
    this.filter$.next(filterValue.trim());
  }

  public retryAction(action: TiiAction): void {
    this.tiiActionService.put(action, {body: {action: 'retry'}}).subscribe({
      next: () => {
        action.retry = true;
        this.alertService.success('Action has been queued for retry');
      },
      error: (error) => {
        this.alertService.error(`Failed to queue action for retry: ${error}`);
      },
    });
  }
}
