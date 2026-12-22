import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {firstValueFrom} from 'rxjs';
import API_URL from 'src/app/config/constants/apiUrl';
import {Group} from '../../models/groups/group';
import {GroupSet} from '../../models/groups/group-set';
import {Program, ProgramInboxItem} from '../../models/program';
import {Project} from '../../models/project';
import {TaskDefinition} from '../../models/task-definition';
import {Unit} from '../../models/unit';
import {ProgramInboxService, ProgramService} from '../program.service';

describe('Program services', () => {
  let http: HttpTestingController;
  let programs: ProgramService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    programs = TestBed.inject(ProgramService);
  });

  afterEach(() => http.verify());

  it('maps the updated settings after linking and unlinking a child', async () => {
    const link = firstValueFrom(programs.link(5, 9));
    const endpoint = API_URL + '/programs/5/children/9';
    const request = http.expectOne({method: 'POST', url: endpoint});
    request.flush({id: 5, children: [{id: 9, code: 'LAB'}]});
    const program = await link;
    expect(program).toBeInstanceOf(Program);
    expect(program.children[0].id).toBe(9);

    const unlink = firstValueFrom(programs.unlink(5, 9));
    http.expectOne({method: 'DELETE', url: endpoint}).flush({id: 5, children: []});
    expect((await unlink).children).toEqual([]);
  });

  it('sends the progression settings for just the selected group set', async () => {
    const progression = {initial_group_id: 10, advance_from_id: 10, advance_to_id: 12};
    const update = firstValueFrom(
      programs.saveRule(5, {id: 3, name: 'Stage', groups: [], enabled: false, ...progression}),
    );
    const request = http.expectOne({method: 'PUT', url: API_URL + '/programs/5/rules/3'});
    expect(request.request.body).toEqual(progression);
    request.flush({id: 5, rules: [{id: 3, enabled: true, ...progression}]});
    expect((await update).rules[0].enabled).toBe(true);
  });

  it('groups shared tasks without combining student submissions or matching local abbreviations', async () => {
    const inbox = TestBed.inject(ProgramInboxService);
    const response = firstValueFrom(inbox.forProgram(5, true));
    const request = http.expectOne((req) => req.url === API_URL + '/programs/5/inbox');
    expect(request.request.params.get('my_students_only')).toBe('true');
    request.flush([
      {id: 1, unit_id: 9, student_id: 2, abbreviation: 'M1', task_definition_id: 8, source_id: 7},
      {id: 2, unit_id: 6, student_id: 2, abbreviation: 'M1', task_definition_id: 9, source_id: 7},
      {
        id: 3,
        unit_id: 4,
        student_id: 2,
        abbreviation: 'M1',
        task_definition_id: 10,
        source_id: null,
      },
    ]);
    const rows = await response;
    expect(rows[0]).toBeInstanceOf(ProgramInboxItem);
    expect(rows.map((row) => row.unitId)).toEqual([9, 6, 4]);
    expect(rows.map((row) => row.filterKey)).toEqual(['program-7', 'program-7', 'unit-10']);
  });
});

describe('Inherited configuration', () => {
  it('uses the Program count after a local group roster has loaded', () => {
    const unit = new Unit();
    unit.inheritedRecords = {Group: [5]};
    const group = new Group(unit);
    group.id = 5;
    group.groupSet = new GroupSet(unit);
    group.groupSet.capacity = 2;
    group.capacityAdjustment = 0;
    group.studentCount = 2;
    group.projectsCache.add({id: 1} as Project);
    expect(group.members).toHaveLength(1);
    expect(group.hasSpace()).toBe(false);
    unit.inheritedRecords = {};
    expect(group.hasSpace()).toBe(true);
  });

  it('only serializes the child feedback stream when saving a shared definition', () => {
    const unit = new Unit();
    unit.inheritedRecords = {TaskDefinition: [9]};
    const definition = new TaskDefinition(unit);
    definition.id = 9;
    definition.name = 'Shared progress log';
    definition.weighting = 4;
    definition.tutorialStream = {abbreviation: 'W1'} as TaskDefinition['tutorialStream'];
    expect(definition.toJson({} as never)).toEqual({task_def: {tutorial_stream_abbr: 'W1'}});
    unit.inheritedRecords = {};
    expect(definition.inheritedFromProgram).toBe(false);
  });
});
