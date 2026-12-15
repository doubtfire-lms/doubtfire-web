import {Injectable} from '@angular/core';
import {EMPTY, Observable} from 'rxjs';
import {Project} from 'src/app/api/models/project';
import {Task} from 'src/app/api/models/task';
import {CableService} from './cable.service';

// 'reconnected' means events may have been missed while the connection was down
export type TaskEvent =
  | 'comment_created'
  | 'status_changed'
  | 'skill_claims_changed'
  | 'skill_claims_verified'
  | 'submission_processed'
  | 'submission_failed'
  | 'reconnected';

export interface ProjectTaskEvent {
  event: TaskEvent;
  taskDefinitionId: number;
}

interface TaskEventMessage {
  event: TaskEvent;
  task_definition_id?: number;
}

// Live task changes from TaskChannel and ProjectChannel
@Injectable({providedIn: 'root'})
export class TaskEventsService {
  constructor(private cable: CableService) {}

  public eventsFor(task: Task): Observable<TaskEvent> {
    const projectId = task?.project?.id;
    const taskDefinitionId = task?.definition?.id;
    if (!projectId || !taskDefinitionId) {
      return EMPTY;
    }

    return this.cable.channelEvents(
      {channel: 'TaskChannel', project_id: projectId, task_definition_id: taskDefinitionId},
      (data: TaskEventMessage) => data.event,
      'reconnected' as TaskEvent,
    );
  }

  // No reconnect resync: refetching every task after a deploy would flood the API
  public projectEventsFor(project: Project): Observable<ProjectTaskEvent> {
    if (!project?.id) {
      return EMPTY;
    }

    return this.cable.channelEvents(
      {channel: 'ProjectChannel', project_id: project.id},
      (data: TaskEventMessage) => ({event: data.event, taskDefinitionId: data.task_definition_id}),
    );
  }
}
