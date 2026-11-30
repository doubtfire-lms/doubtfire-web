import {ComponentFixture, TestBed} from '@angular/core/testing';
import {UnitRoomManagementComponent} from './unit-room-management.component';

describe('UnitRoomManagementComponent', () => {
  let component: UnitRoomManagementComponent;
  let fixture: ComponentFixture<UnitRoomManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UnitRoomManagementComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UnitRoomManagementComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
