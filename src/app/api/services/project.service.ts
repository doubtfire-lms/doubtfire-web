import {CachedEntityService, MappingProcess, RequestOptions} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, tap} from 'rxjs';
import {
  CampusService,
  Project,
  Unit,
  UnitService,
  UserService,
} from 'src/app/api/models/doubtfire-model';
import {AppInjector} from 'src/app/app-injector';
import API_URL from 'src/app/config/constants/apiUrl';
import {GroupService} from './group.service';
import {TaskOutcomeAlignmentService} from './task-outcome-alignment.service';
import {TaskService} from './task.service';

@Injectable()
export class ProjectService extends CachedEntityService<Project> {
  protected readonly endpointFormat = 'projects/:id:';

  public readonly studentEndpointFormat = 'students';

  constructor(
    httpClient: HttpClient,
    private campusService: CampusService,
    private userService: UserService,
    private taskService: TaskService,
    private taskOutcomeAlignmentService: TaskOutcomeAlignmentService,
    private groupService: GroupService,
  ) {
    super(httpClient, API_URL);

    this.mapping.addKeys(
      //TODO: stats?
      'id',
      {
        keys: ['campus', 'campus_id'],
        toEntityOp: (data: object, key: string, entity: Project) => {
          if (data['campus_id']) {
            return this.campusService.get(data['campus_id']).subscribe((campus) => {
              entity.campus = campus;
            });
          }
        },
        toJsonFn: (entity: Project, _key: string) => {
          return entity.campus ? entity.campus.id : entity.originalJson['camput_id'] ? -1 : null;
        },
      },
      {
        keys: 'student',
        toEntityFn: (data: object) => {
          const userData = data['student'];

          return this.userService.cache.getOrCreate(userData.id, this.userService, userData);
        },
      },
      {
        keys: 'userId',
        toEntityOp: (data: object, key: string, entity: Project) => {
          // The project response already includes the student for staff viewers.
          if (data['student']) {
            return;
          }

          const userId = data['user_id'];

          this.userService.get(userId).subscribe({
            next: (user) => {
              entity.student = user;
            },
          });
        },
      },
      'enrolled',
      'targetGrade',
      'requiredModuleTasks',
      'moduleTaskPlacements',
      'submittedGrade',
      'portfolioFiles',
      'compilePortfolio',
      'similarityFlag',
      'specConDays',
      'staffNoteCount',
      {
        keys: 'hasPortfolio',
        toEntityFn: (data: object, key: string, entity: Project) => {
          const result = data[key] === true;

          if (result) {
            entity.portfolioStatus = 1;
          } else if (entity.compilePortfolio) {
            entity.portfolioStatus = 0.5;
          } else {
            entity.portfolioStatus = 0;
          }

          return result;
        },
      },
      'portfolioAvailable',
      'usesDraftLearningSummary',
      {
        keys: ['taskStats', 'stats'],
        toEntityOp: (data: object, key: string, entity: Project) => {
          const values = data[key];
          entity.taskStats = [
            {
              key: 'fail',
              value: Math.round((values['red_pct'] || 0) * 100),
            },
            {
              key: 'not_started',
              value: Math.round((values['grey_pct'] ?? 1) * 100),
            },
            {
              key: 'assess_in_portfolio',
              value: Math.round((values['aip_pct'] || 0) * 100),
            },
            {
              key: 'working_on_it',
              value: Math.round((values['orange_pct'] || 0) * 100),
            },
            {
              key: 'fix_and_resubmit',
              value: Math.round((values['dark_orange_pct'] || 0) * 100),
              color: '#c46f00',
              label: 'Redo, Need Help or Fix and Resubmit',
            },
            {
              key: 'ready_for_feedback',
              value: Math.round((values['blue_pct'] || 0) * 100),
            },
            {
              key: 'complete',
              value: Math.round((values['green_pct'] || 0) * 100),
            },
          ];

          entity.orderScale = Math.round((values['order_scale'] || 0) * 100);
        },
      },
      'grade',
      'gradeRationale',
      {
        keys: 'unit',
        toEntityFn: (data: object, key: string, entity: Project) => {
          const unitService: UnitService = AppInjector.get(UnitService);
          const unitData = data['unit'];
          const result = unitService.cache.getOrCreate(unitData.id, unitService, unitData);
          result.studentCache.add(entity);
          return result;
        },
        toJsonFn: (entity: Project, _key: string) => {
          return entity.unit?.id;
        },
      },
      {
        keys: 'unitId',
        toEntityOpAsync: (process: MappingProcess<Project>) => {
          const unitService: UnitService = AppInjector.get(UnitService);
          const unitId = process.data['unit_id'];
          // Load what we have... or a a stub for now...
          process.entity.unit = unitService.cache.getOrCreate(unitId, unitService, {id: unitId});
          return unitService.loadDetails(unitId).subscribe((unit) => {
            process.entity.unit = unit;
            unit.studentCache.add(process.entity);
            process.continue();
          });
        },
      },
      {
        keys: 'tutorialEnrolments',
        toEntityOp: (data: object, key: string, project: Project) => {
          const unit: Unit = project.unit;
          data[key]?.forEach((tutorialEnrolment: {tutorial_id: number}) => {
            if (tutorialEnrolment.tutorial_id) {
              const tutorial = unit.tutorialsCache.get(tutorialEnrolment.tutorial_id);
              // The unit's tutorials may not have loaded yet - project mappings can run
              // against a unit stub, as the progressive route resolution creates. Dropping
              // the enrolment leaves this project without a tutorial until it is mapped
              // again, which hides it behind the "My Tutorials" filter, but failing here
              // would abort the mapping of this project and every project after it in the
              // response.
              if (tutorial) {
                project.tutorialEnrolmentsCache.add(tutorial);
              }
            }
          });
        },
      },
      {
        keys: 'groups',
        toEntityOp: (data: object, key: string, project: Project) => {
          data[key]?.forEach((group) => {
            const theGroup = project.unit.groupSetsCache
              .get(group.group_set_id)
              .groupsCache.getOrCreate(group.id, this.groupService, group, {
                constructorParams: project.unit,
              });

            project.groupCache.add(theGroup);
            theGroup.projectsCache.add(project);
          });
        },
        toJsonFn: (entity: Project, _key: string) => {
          return entity.unit?.id;
        },
      },
      {
        keys: 'tasks',
        toEntityOp: (data: object, key: string, project: Project) => {
          // create tasks from json
          data['tasks']?.forEach((taskData) => {
            const task = project.taskCache.getOrCreate(taskData['id'], this.taskService, taskData, {
              constructorParams: project,
            });
            if (task.definition && task.isModuleTask) {
              // A project refresh can supply a linked task while its placeholder is still cached.
              project.taskCache.delete(task.definition.abbreviation);
            }
          });

          project.unit.setupTasksForStudent(project);
        },
      },
      {
        keys: 'taskOutcomeAlignments',
        toEntityOp: (data: object, key: string, project: Project) => {
          data[key]?.forEach((alignment) => {
            project.taskOutcomeAlignmentsCache.getOrCreate(
              alignment['id'],
              taskOutcomeAlignmentService,
              alignment,
              {
                constructorParams: project,
              },
            );
          });
        },
      },
      'escalationAttemptsRemaining',
      'portfolioSubmissionDate',
    );

    this.mapping.addJsonKey(
      'enrolled',
      'targetGrade',
      'submittedGrade',
      'compilePortfolio',
      'grade',
      'gradeRationale',
      'campus',
    );
  }

  public createInstanceFrom(_json: object, other?: Unit): Project {
    return new Project(other);
  }

  public override fetchAll(
    pathIds?: object,
    options?: RequestOptions<Project>,
  ): Observable<Project[]> {
    // Merge summaries into the same projects held by cached detail requests.
    // Replacing them would drop portfolio files and other detail-only fields.
    return super.fetchAll(pathIds, {
      ...options,
      sourceCache: options?.sourceCache ?? options?.cache ?? this.cache,
    });
  }

  public loadStudents(
    unit: Unit,
    withdrawnOnly: boolean = false,
    useFetch: boolean = false,
  ): Observable<Project[]> {
    const options: RequestOptions<Project> = {
      cache: unit.studentCache,
      endpointFormat: this.studentEndpointFormat,
      params: {
        withdrawn: withdrawnOnly,
        unit_id: unit.id,
      },
      constructorParams: unit,
    };

    if (useFetch) {
      return super.fetchAll(undefined, options);
    } else {
      return super.query(undefined, options);
    }
  }

  public loadProject(
    proj: Project | number,
    unit: Unit,
    useFetch: boolean = false,
    recordAttendance: boolean = false,
  ): Observable<Project> {
    const options: RequestOptions<Project> = {
      cache: unit.studentCache,
      sourceCache: unit.studentCache,
      constructorParams: unit,
      cacheBehaviourOnGet: 'cacheQuery',
    };

    if (recordAttendance) {
      options.params = {record_attendance: true};
      return super.fetch(proj, options).pipe(tap((project) => project.engagementCache.clear()));
    }

    if (useFetch) {
      return super.fetch(proj, options);
    } else {
      return super.get(proj, options);
    }
  }
}
