import {ChangeDetectionStrategy, Component, OnDestroy, OnInit} from '@angular/core';
import {PageEvent} from '@angular/material/paginator';
import {Sort} from '@angular/material/sort';
import {Subject, Subscription, debounceTime, distinctUntilChanged, switchMap} from 'rxjs';
import {User, UserSearchQuery, UserSortField} from 'src/app/api/models/doubtfire-model';
import {UserService} from 'src/app/api/models/doubtfire-model';
import {FileDownloaderService} from 'src/app/common/file-downloader/file-downloader.service';
import {EditProfileDialogService} from 'src/app/common/modals/edit-profile-dialog/edit-profile-dialog.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {DoubtfireConstants} from 'src/app/config/constants/doubtfire-constants';

@Component({
  selector: 'f-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class FUsersComponent implements OnInit, OnDestroy {
  displayedColumns: string[] = [
    'avatar',
    'firstName',
    'lastName',
    'username',
    'email',
    'systemRole',
    'observeAllUnits',
    'createdAt',
  ];
  public users: User[] = [];
  public total = 0;
  public loading = false;
  public search: UserSearchQuery = {page: 1, perPage: 25, sort: 'created_at', direction: 'asc'};
  public filter = '';

  // Emits whenever the page should be fetched again; switchMap drops stale responses
  private readonly reload$: Subject<void> = new Subject();
  private readonly filter$: Subject<string> = new Subject();
  private subscriptions: Subscription[] = [];
  externalName: string;
  uploadEndpoint: string;

  constructor(
    private userService: UserService,
    private editProfileDialogService: EditProfileDialogService,
    private constants: DoubtfireConstants,
    private fileDownloaderService: FileDownloaderService,
    private alerts: AlertService,
  ) {}

  ngOnInit(): void {
    this.subscriptions.push(
      this.reload$
        .pipe(
          switchMap(() => {
            this.loading = true;
            return this.userService.searchUsers(this.search);
          }),
        )
        .subscribe({
          next: (page) => {
            this.users = page.users;
            this.total = page.total;
            this.loading = false;
          },
          error: () => {
            this.loading = false;
            this.alerts.error('Unable to load users');
          },
        }),
      this.filter$.pipe(debounceTime(300), distinctUntilChanged()).subscribe((query) => {
        this.search = {...this.search, query, page: 1};
        this.reload$.next();
      }),
      this.constants.ExternalName.subscribe((externalName) => {
        this.externalName = externalName;
      }),
    );

    this.uploadEndpoint = this.userService.csvURL;
    this.reload$.next();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  protected downloadUsers() {
    this.fileDownloaderService.downloadFile(this.userService.csvURL, 'Users.csv');
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  // TODO: This needs to be brought out into a service which replaces the old csv-result-modal
  protected onUserUploadSuccess(event) {
    const max_full_errors = 5;
    const num_errors = event.body.errors?.length;
    const num_success = event.body.success?.length;
    const num_ignored = event.body.ignored?.length;

    // build error string
    let error_string = `${num_success} users successfully updated, `;
    error_string += `${num_ignored} users ignored, `;
    error_string += `${num_errors} users contained an error in the CSV...`;

    event.body.errors?.slice(0, max_full_errors).forEach((error) => {
      error_string += error.message + '\n';
    });

    if (num_errors > max_full_errors) {
      error_string += `... and ${num_errors - max_full_errors} more`;
    }
    this.alerts.error(error_string);

    this.reload$.next();
  }

  public showUserModal(user?: User) {
    const userToShow = user ? user : this.userService.createInstanceFrom({});
    this.editProfileDialogService
      .openDialog(userToShow, 'edit', !!user)
      .afterClosed()
      .subscribe(() => this.reload$.next());
  }

  public sortData(sort: Sort) {
    // Column sort ids are the API's sort names; clearing the sort goes back to oldest first
    this.search = sort.direction
      ? {...this.search, sort: sort.active as UserSortField, direction: sort.direction, page: 1}
      : {...this.search, sort: 'created_at', direction: 'asc', page: 1};
    this.reload$.next();
  }

  public onPage(event: PageEvent) {
    this.search = {...this.search, page: event.pageIndex + 1, perPage: event.pageSize};
    this.reload$.next();
  }

  applyFilter(filterValue: string) {
    this.filter$.next(filterValue.trim());
  }
}
