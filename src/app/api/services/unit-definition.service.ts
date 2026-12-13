import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import API_URL from 'src/app/config/constants/apiUrl';
import {SkillLevelService} from './skills/skill-level.service';

@Injectable({providedIn: 'root'})
export class UnitDefinitionService extends CachedEntityService<UnitDefinition> {
  protected readonly endpointFormat = 'unit_definitions/:id:';

  constructor(
    http: HttpClient,
    private levels: SkillLevelService,
  ) {
    super(http, API_URL);
    this.mapping.addKeys(
      'id',
      'code',
      'name',
      'description',
      'version',
      'requiredSkillCount',
      'studentClaimCap',
      'studentSkillCaps',
      {
        keys: 'requiredSkills',
        toEntityOp: (
          data: {required_skills?: object[]},
          _key: string,
          definition: UnitDefinition,
        ) => {
          definition.requiredSkills = (data.required_skills ?? []).map((json) =>
            this.levels.cache.getOrCreate(json['id'], this.levels, json),
          );
          definition.requiredSkillCount = definition.requiredSkills.length;
        },
      },
    );
  }

  public createInstanceFrom(): UnitDefinition {
    return new UnitDefinition();
  }
}
