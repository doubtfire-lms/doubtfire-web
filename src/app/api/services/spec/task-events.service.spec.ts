import {beforeEach, describe, expect, it, vi} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {Subject, map} from 'rxjs';
import {Project} from 'src/app/api/models/project';
import {Task} from 'src/app/api/models/task';
import {CableService} from '../cable.service';
import {ProjectTaskEvent, TaskEvent, TaskEventsService} from '../task-events.service';

type ToEvent = (data: {event: TaskEvent; task_definition_id?: number}) => unknown;

describe('TaskEventsService', () => {
  const task = {project: {id: 1}, definition: {id: 2}} as Task;
  let service: TaskEventsService;
  let channelEvents: ReturnType<typeof vi.fn>;
  let messages: Subject<{event: TaskEvent; task_definition_id?: number}>;

  beforeEach(() => {
    messages = new Subject();
    // Mirrors CableService mapping each raw message through toEvent
    channelEvents = vi.fn((_identifier: object, toEvent: ToEvent) => messages.pipe(map(toEvent)));

    TestBed.configureTestingModule({
      providers: [{provide: CableService, useValue: {channelEvents}}],
    });
    service = TestBed.inject(TaskEventsService);
  });

  it('subscribes to the task channel and resyncs on reconnect', () => {
    service.eventsFor(task).subscribe();

    expect(channelEvents).toHaveBeenCalledWith(
      {channel: 'TaskChannel', project_id: 1, task_definition_id: 2},
      expect.any(Function),
      'reconnected',
    );
  });

  it('passes task events through', () => {
    const events: TaskEvent[] = [];
    service.eventsFor(task).subscribe((event) => events.push(event));

    messages.next({event: 'comment_created'});

    expect(events).toEqual(['comment_created']);
  });

  it('maps project events to their task definition without a reconnect resync', () => {
    const events: ProjectTaskEvent[] = [];
    service.projectEventsFor({id: 1} as Project).subscribe((event) => events.push(event));

    expect(channelEvents).toHaveBeenCalledWith(
      {channel: 'ProjectChannel', project_id: 1},
      expect.any(Function),
    );
    messages.next({event: 'status_changed', task_definition_id: 2});

    expect(events).toEqual([{event: 'status_changed', taskDefinitionId: 2}]);
  });

  it('ignores tasks without a project', () => {
    service.eventsFor({definition: {id: 2}} as Task).subscribe();

    expect(channelEvents).not.toHaveBeenCalled();
  });
});
