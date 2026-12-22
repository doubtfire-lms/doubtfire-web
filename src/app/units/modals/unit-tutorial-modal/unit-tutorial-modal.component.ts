import {RequestOptions} from 'ngx-entity-service';
import {ChangeDetectionStrategy, Component, Inject, OnInit} from '@angular/core';
import {UntypedFormControl, Validators} from '@angular/forms';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {
  Observable,
  catchError,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
  timer,
} from 'rxjs';
import {
  Campus,
  CampusService,
  Tutorial,
  TutorialService,
  TutorialStream,
  Unit,
  User,
} from 'src/app/api/models/doubtfire-model';
import {LocationRoom} from 'src/app/api/models/locations/location-room';
import {LocationRoomService} from 'src/app/api/services/locations/location-room.service';
import {EntityFormComponent} from 'src/app/common/entity-form/entity-form.component';
import {ConfirmationModalService} from 'src/app/common/modals/confirmation-modal/confirmation-modal.service';
import {AlertService} from 'src/app/common/services/alert.service';

// Default duration for a new tutorial, in minutes (2 hours).
const DEFAULT_TUTORIAL_DURATION_MINUTES = 120;

interface RoomSearch {
  rooms: LocationRoom[];
  status: 'idle' | 'loading' | 'ready' | 'error';
}

@Component({
  selector: 'f-unit-tutorial-modal',
  templateUrl: 'unit-tutorial-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class UnitTutorialModalComponent extends EntityFormComponent<Tutorial> implements OnInit {
  unit: Unit;
  stream: TutorialStream;
  campuses: Campus[] = new Array<Campus>();
  roomSearch$: Observable<RoomSearch>;

  days: string[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
    'Asynchronous',
  ];

  constructor(
    public dialogRef: MatDialogRef<UnitTutorialModalComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {unit: Unit; stream?: TutorialStream; tutorial?: Tutorial},
    private tutorialService: TutorialService,
    private campusService: CampusService,
    private locationRoomService: LocationRoomService,
    private alerts: AlertService,
    private confirmationModal: ConfirmationModalService,
  ) {
    super(
      {
        meetingDay: new UntypedFormControl('', [Validators.required]),
        meetingTime: new UntypedFormControl(null, [Validators.required]),
        meetingLocation: new UntypedFormControl('', [Validators.required]),
        roomId: new UntypedFormControl(null),
        abbreviation: new UntypedFormControl('', [Validators.required]),
        campus: new UntypedFormControl(null, []),
        capacity: new UntypedFormControl('', [Validators.required]),
        durationMinutes: new UntypedFormControl(DEFAULT_TUTORIAL_DURATION_MINUTES, [
          Validators.required,
          Validators.min(1),
        ]),
        tutor: new UntypedFormControl(null, [Validators.required]),
      },
      'Tutorial',
    );
  }

  ngOnInit(): void {
    this.unit = this.data.unit;
    this.stream = this.data.stream;
    if (this.data.tutorial) {
      this.flagEdit(this.data.tutorial);
      this.formData.patchValue({meetingLocation: this.data.tutorial.displayLocation});
    }

    this.roomSearch$ = this.formData.valueChanges.pipe(
      startWith(this.formData.value),
      map(({campus, meetingLocation, roomId}) => ({
        campusId: campus?.id,
        query: !roomId && typeof meetingLocation === 'string' ? meetingLocation.trim() : '',
      })),
      distinctUntilChanged((a, b) => a.campusId === b.campusId && a.query === b.query),
      switchMap(({campusId, query}): Observable<RoomSearch> => {
        if (!campusId || !query) {
          return of({rooms: [], status: 'idle'});
        }

        return timer(250).pipe(
          switchMap(() =>
            this.locationRoomService.searchForTutorial(this.unit.id, campusId, query),
          ),
          map((rooms): RoomSearch => ({rooms, status: 'ready'})),
          startWith<RoomSearch>({rooms: [], status: 'loading'}),
          catchError(() => of<RoomSearch>({rooms: [], status: 'error'})),
        );
      }),
    );

    this.campusService.query().subscribe((campuses) => {
      this.campuses.push(...campuses);
    });
  }

  public get streamName(): string {
    return this.stream ? `${this.stream.name} - ${this.stream.abbreviation}` : 'No stream';
  }

  public get isEditing(): boolean {
    return !!this.selected;
  }

  displayRoomOption(value: LocationRoom | string | null): string {
    return typeof value === 'string' ? value : (value?.locationLabel ?? '');
  }

  selectRoom(room: LocationRoom): void {
    this.formData.patchValue({roomId: room.id, meetingLocation: room.locationLabel});
  }

  changeCampus(): void {
    const tutorial = this.data.tutorial;
    const {roomId, meetingLocation} = this.formData.value;
    if (roomId && roomId === tutorial?.roomId) {
      this.formData.patchValue({
        roomId: null,
        meetingLocation: tutorial.meetingLocation || meetingLocation,
      });
      return;
    }

    this.clearRoomLink();
  }

  clearRoomLink(): void {
    const roomId = this.formData.get('roomId');
    if (roomId.value !== null) {
      roomId.setValue(null);
    }
  }

  clearLinkedLocation(): void {
    if (this.formData.get('roomId').value) {
      this.formData.patchValue({roomId: null, meetingLocation: ''});
    }
  }

  override hasChanges(): boolean {
    return Object.keys(this.getFormDataChanges()).length > 0;
  }

  override getFormDataChanges(): object {
    const changes = super.getFormDataChanges();
    if (
      this.selected.room &&
      !('roomId' in changes) &&
      changes['meetingLocation'] === this.selected.displayLocation
    ) {
      delete changes['meetingLocation'];
    }
    return changes;
  }

  submit(): void {
    super.submit(this.tutorialService, this.alerts, () => this.dialogRef.close());
  }

  deleteTutorial(): void {
    const tutorial = this.selected;
    this.confirmationModal.show(
      `Delete Tutorial ${tutorial.abbreviation}`,
      'Are you sure you want to delete this tutorial?',
      () =>
        this.tutorialService.delete(tutorial, this.optionsOnRequest('delete')).subscribe({
          next: () => {
            this.alerts.success('Tutorial deleted', 2000);
            this.dialogRef.close();
          },
          error: (message: string) => {
            this.alerts.error(message || 'Unable to delete tutorial', 8000);
          },
        }),
    );
  }

  protected override formDataToNewObject(): Tutorial {
    return Object.assign(new Tutorial(this.unit), this.formData.value, {
      tutorialStream: this.stream,
    });
  }

  /**
   * Ensure that the unit is passed to the Tutorial entity when create is called, and that the new
   * tutorial lands in the unit's cache so the list behind the modal picks it up.
   */
  protected override optionsOnRequest(
    _kind: 'create' | 'update' | 'delete',
  ): RequestOptions<Tutorial> {
    return {
      constructorParams: this.unit,
      cache: this.unit.tutorialsCache,
    };
  }

  // Required to match the selected campus and tutor against the option values.
  // See: https://angular.io/api/forms/SelectControlValueAccessor
  compareSelection(aEntity: User | Campus | {user_id: number}, bEntity: User | Campus) {
    if (!aEntity || !bEntity) {
      return;
    }
    if (bEntity instanceof User) {
      // The form control holds a User, while some payloads supply {user_id} - accept either.
      if ('user_id' in aEntity) {
        return aEntity.user_id === bEntity.id;
      }
      return aEntity.id === bEntity.id;
    } else {
      return 'id' in aEntity && aEntity.id === bEntity.id;
    }
  }
}
