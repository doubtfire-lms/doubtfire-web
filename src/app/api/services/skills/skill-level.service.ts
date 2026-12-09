import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {SkillLevel} from 'src/app/api/models/skills';
import API_URL from 'src/app/config/constants/apiUrl';

@Injectable({providedIn: 'root'})
export class SkillLevelService extends CachedEntityService<SkillLevel> {
  protected readonly endpointFormat = 'skill_levels/:id:';

  constructor(http: HttpClient) {
    super(http, API_URL);
    this.mapping.addKeys(
      'id',
      'skillId',
      'name',
      'rank',
      'description',
      'official',
      'skillCode',
      'skillName',
      'skillDescription',
      'frameworkId',
    );
  }

  public createInstanceFrom(): SkillLevel {
    return new SkillLevel();
  }
}
