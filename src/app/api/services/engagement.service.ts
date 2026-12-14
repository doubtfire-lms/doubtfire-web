import {CachedEntityService, RequestOptions} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, finalize, map, shareReplay, tap} from 'rxjs';
import {
  Engagement,
  EngagementCommentService,
  Project,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import API_URL from 'src/app/config/constants/apiUrl';
import {MappingFunctions} from './mapping-fn';

export interface EngagementData {
  engagementType: string;
  note: string;
  occurredAt: Date;
  projectIds?: number[];
  evidenceUrl?: string;
  attachment?: File;
}

export interface EngagementUpdate extends Partial<EngagementData> {
  removeEvidence?: boolean;
}

export interface DiscussionTaskStatusUpdate {
  taskDefinitionId: number;
  fromStatus: string;
  toStatus: string;
}

@Injectable()
export class EngagementService extends CachedEntityService<Engagement> {
  protected readonly endpointFormat = 'projects/:projectId:/engagements/:id:';
  private readonly classDiscussionEndpointFormat =
    'projects/:projectId:/engagements/class_discussion';

  private readonly engagementRequests: WeakMap<Project, Observable<Engagement[]>> = new WeakMap();

  constructor(
    httpClient: HttpClient,
    private userService: UserService,
    private engagementCommentService: EngagementCommentService,
  ) {
    super(httpClient, API_URL);

    this.mapping.addKeys(
      'id',
      'engagementType',
      'note',
      'evidenceUrl',
      'contentType',
      'hasAttachment',
      'attachmentFileName',
      'commentCount',
      {
        keys: 'user',
        toEntityFn: (data: object, key: string) => {
          return this.userService.cache.getOrCreate(data[key].id, this.userService, data[key]);
        },
      },
      {
        keys: 'students',
        toEntityOp: (data: object, key: string, engagement: Engagement) => {
          engagement.students = (data[key] ?? []).map((student) =>
            this.userService.cache.getOrCreate(student.id, this.userService, student),
          );
        },
      },
      {
        keys: 'occurredAt',
        toEntityFn: MappingFunctions.mapDate,
      },
      {
        keys: 'createdAt',
        toEntityFn: MappingFunctions.mapDate,
      },
      {
        keys: 'updatedAt',
        toEntityFn: MappingFunctions.mapDate,
      },
      {
        keys: 'comments',
        toEntityOp: (data: object, key: string, engagement: Engagement) => {
          engagement.commentCache.clear();
          data[key]?.forEach((comment) => {
            engagement.commentCache.getOrCreate(
              comment.id,
              this.engagementCommentService,
              comment,
              {constructorParams: engagement},
            );
          });
          this.engagementCommentService.updateCommentReplies(engagement.comments);
        },
      },
    );
  }

  createInstanceFrom(_json: object, other?: Project): Engagement {
    return new Engagement(other);
  }

  loadEngagements(project: Project, refresh: boolean = false): Observable<Engagement[]> {
    const pending = this.engagementRequests.get(project);
    if (pending) {
      return pending;
    }

    const options: RequestOptions<Engagement> = {
      endpointFormat: this.endpointFormat,
      cache: project.engagementCache,
      sourceCache: project.engagementCache,
      cacheBehaviourOnGet: 'cacheQuery',
      constructorParams: project,
    };
    const pathIds = {projectId: project.id};

    const previous = project.engagementCache.currentValues;
    const source = refresh ? this.fetchAll(pathIds, options) : this.query(pathIds, options);
    const request = source.pipe(
      tap((engagements) => {
        // EntityCache expires the query but retains stamps deleted on the server.
        const ids = new Set(engagements.map((stamp) => stamp.id));
        for (const stamp of previous) {
          if (!ids.has(stamp.id)) {
            project.engagementCache.delete(stamp.id);
          }
        }
      }),
      finalize(() => this.engagementRequests.delete(project)),
      shareReplay({bufferSize: 1, refCount: false}),
    );
    this.engagementRequests.set(project, request);
    return request;
  }

  loadEngagement(engagement: Engagement): Observable<Engagement> {
    return this.fetch(
      {
        projectId: engagement.project.id,
        id: engagement.id,
      },
      {
        endpointFormat: this.endpointFormat,
        cache: engagement.project.engagementCache,
        constructorParams: engagement.project,
      },
    );
  }

  createEngagement(project: Project, data: EngagementData): Observable<Engagement> {
    return this.create(
      {projectId: project.id},
      {
        endpointFormat: this.endpointFormat,
        cache: project.engagementCache,
        constructorParams: project,
        body: this.toFormData(data),
      },
    ).pipe(
      tap(() => {
        for (const id of data.projectIds ?? []) {
          if (id !== project.id) {
            project.unit.studentCache.get(id)?.engagementCache.clear();
          }
        }
      }),
    );
  }

  recordClassDiscussion(
    project: Project,
    taskStatusUpdates: DiscussionTaskStatusUpdate[] = [],
  ): Observable<boolean> {
    return this.post<{recorded: boolean}>(
      {projectId: project.id},
      {
        endpointFormat: this.classDiscussionEndpointFormat,
        body: {
          task_status_updates: taskStatusUpdates.map((update) => ({
            task_definition_id: update.taskDefinitionId,
            from_status: update.fromStatus,
            to_status: update.toStatus,
          })),
        },
      },
    ).pipe(
      map(({recorded}) => recorded),
      tap((recorded) => {
        if (recorded) {
          project.engagementCache.clear();
        }
      }),
    );
  }

  updateEngagement(engagement: Engagement, data: EngagementUpdate): Observable<Engagement> {
    return this.update(
      {
        projectId: engagement.project.id,
        id: engagement.id,
      },
      {
        endpointFormat: this.endpointFormat,
        cache: engagement.project.engagementCache,
        entity: engagement,
        body: this.toFormData(data),
      },
    );
  }

  deleteEngagement(engagement: Engagement): Observable<boolean> {
    return this.delete<boolean>(
      {
        projectId: engagement.project.id,
        id: engagement.id,
      },
      {
        endpointFormat: this.endpointFormat,
        cache: engagement.project.engagementCache,
      },
    ).pipe(
      tap(() => {
        if (engagement.students.length > 1) {
          engagement.project.unit.students.forEach((p) => p.engagementCache.delete(engagement.id));
        }
      }),
    );
  }

  private toFormData(data: EngagementUpdate): FormData {
    const body = new FormData();

    if (data.engagementType !== undefined) {
      body.append('engagement_type', data.engagementType);
    }
    if (data.note !== undefined) {
      body.append('note', data.note);
    }
    if (data.occurredAt !== undefined) {
      body.append('occurred_at', data.occurredAt.toISOString());
    }
    data.projectIds?.forEach((projectId) => body.append('project_ids[]', String(projectId)));
    if (data.evidenceUrl !== undefined) {
      body.append('evidence_url', data.evidenceUrl);
    }
    if (data.attachment !== undefined) {
      body.append('attachment', data.attachment);
    }
    if (data.removeEvidence !== undefined) {
      body.append('remove_evidence', String(data.removeEvidence));
    }

    return body;
  }
}
