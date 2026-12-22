import {EntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable, map} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {Program, ProgramGroupRule, ProgramInboxItem} from '../models/program';

@Injectable({providedIn: 'root'})
export class ProgramService extends EntityService<Program> {
  protected readonly endpointFormat = 'programs/:id:';
  private readonly childrenEndpoint = 'programs/:id:/children/:childId:';

  constructor(http: HttpClient) {
    super(http, API_URL);
    this.mapping.addKeys('id', 'parent', 'definition', 'children', 'available', 'rules');
  }

  public override createInstanceFrom(): Program {
    return new Program();
  }

  public start(id: number): Observable<Program> {
    return this.settings(this.post<object>({id}, {body: {}}));
  }

  public link(id: number, childId: number): Observable<Program> {
    return this.settings(
      this.post<object>({id, childId}, {endpointFormat: this.childrenEndpoint, body: {}}),
    );
  }

  public unlink(id: number, childId: number): Observable<Program> {
    return this.settings(
      this.delete<object>({id, childId}, {endpointFormat: this.childrenEndpoint}),
    );
  }

  public saveRule(id: number, rule: ProgramGroupRule): Observable<Program> {
    const {initial_group_id, advance_from_id, advance_to_id} = rule;
    return this.settings(
      this.put<object>(
        {id, setId: rule.id},
        {
          endpointFormat: 'programs/:id:/rules/:setId:',
          body: {initial_group_id, advance_from_id, advance_to_id},
        },
      ),
    );
  }

  private settings(request: Observable<object>): Observable<Program> {
    return request.pipe(map((data) => this.buildInstance(data)));
  }
}

@Injectable({providedIn: 'root'})
export class ProgramInboxService extends EntityService<ProgramInboxItem> {
  protected readonly endpointFormat = 'programs/:id:/inbox';

  constructor(http: HttpClient) {
    super(http, API_URL);
    this.mapping.addKeys(
      'id',
      'unitId',
      'unitCode',
      'unitName',
      'studentId',
      'studentName',
      'taskName',
      'abbreviation',
      'sourceId',
      'taskDefinitionId',
      'status',
      'waitingSince',
      'pinned',
      'numNewComments',
      'groups',
    );
  }

  public override createInstanceFrom(): ProgramInboxItem {
    return new ProgramInboxItem();
  }

  public forProgram(id: number, mine: boolean): Observable<ProgramInboxItem[]> {
    return this.query({id}, {params: {my_students_only: mine}});
  }
}
