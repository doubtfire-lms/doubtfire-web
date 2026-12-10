import {ChangeDetectionStrategy, Component} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {CreateNewUnitModalContentComponent} from './create-new-unit-modal-content.component';

@Component({
  selector: 'create-new-unit-modal',
  templateUrl: './create-new-unit-modal.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateNewUnitModal {
  constructor(public dialog: MatDialog) {}
  public show(kind?: 'unit' | 'module'): void {
    this.dialog.open(CreateNewUnitModalContentComponent, {
      data: {kind},
      width: '500px',
    });
  }
}
