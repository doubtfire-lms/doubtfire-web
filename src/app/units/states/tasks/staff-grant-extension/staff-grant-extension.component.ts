import {AfterViewInit, Component, OnDestroy, OnInit} from '@angular/core';
import {ActivatedRoute} from '@angular/router';
import {BehaviorSubject, Subject, takeUntil} from 'rxjs';
import {TaskDefinition, Unit} from 'src/app/api/models/doubtfire-model';

@Component({
  selector: 'f-staff-grant-extension',
  templateUrl: './staff-grant-extension.component.html',
  styleUrls: ['./staff-grant-extension.component.scss'],
  standalone: false,
})
export class StaffGrantExtensionComponent implements OnInit, AfterViewInit, OnDestroy {
  unit?: Unit;

  selectedTaskDefinition$: BehaviorSubject<TaskDefinition> = new BehaviorSubject(null);
  selectedTaskDefinition: TaskDefinition | null = null;
  isFormActive = false;
  unitId?: number;
  taskDefinitionId?: number;

  private destroy$: Subject<void> = new Subject();

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.selectedTaskDefinition$.pipe(takeUntil(this.destroy$)).subscribe((taskDef) => {
      this.selectedTaskDefinition = taskDef;
      this.isFormActive = !!taskDef;
      this.taskDefinitionId = taskDef?.id;
    });

    this.route.parent?.data.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      const unit = data['unit'] as Unit;
      if (this.unitId !== unit.id) {
        this.selectedTaskDefinition$.next(null);
      }
      this.unit = unit;
      this.unitId = unit.id;
    });
  }

  ngAfterViewInit(): void {
    (document.scrollingElement ?? document.documentElement).scrollTop = 0;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
