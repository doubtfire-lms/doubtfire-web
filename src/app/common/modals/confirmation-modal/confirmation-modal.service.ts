import {Injectable} from '@angular/core';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {ConfirmationModalComponent, ConfirmationModalData} from './confirmation-modal.component';

@Injectable({
  providedIn: 'root',
})
export class ConfirmationModalService {
  constructor(public dialog: MatDialog) {}

  public show(
    title: string,
    message: string,
    action?: () => void,
    cancelAction?: () => void,
    confirmText?: string,
    cancelText?: string,
    hideCancel: boolean = false,
    disableClose: boolean = false,
    acknowledgement?: string,
  ): MatDialogRef<ConfirmationModalComponent, ConfirmationModalData> {
    return this.dialog.open<ConfirmationModalComponent, ConfirmationModalData>(
      ConfirmationModalComponent,
      {
        disableClose,
        data: {
          title,
          message,
          action,
          cancelAction,
          confirmText,
          cancelText,
          hideCancel,
          acknowledgement,
        },
        position: {top: '2.5%'},
        width: '100%',
        maxWidth: '650px',
      },
    );
  }
}
