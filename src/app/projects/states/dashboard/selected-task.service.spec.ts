import {beforeEach, describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {EMPTY} from 'rxjs';
import {TaskEventsService} from 'src/app/api/services/task-events.service';
import {TaskService} from 'src/app/api/services/task.service';
import {GlobalStateService} from '../index/global-state.service';
import {SelectedTaskService} from './selected-task.service';

const emptyProvider = {};

describe('SelectedTaskService', () => {
  let service: SelectedTaskService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SelectedTaskService,
        {provide: TaskService, useValue: emptyProvider},
        {provide: GlobalStateService, useValue: emptyProvider},
        {provide: TaskEventsService, useValue: {eventsFor: () => EMPTY}},
      ],
    });
    service = TestBed.inject(SelectedTaskService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
