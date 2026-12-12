import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Skill} from 'src/app/api/models/skills';
import API_URL from 'src/app/config/constants/apiUrl';
import {SkillLevelService} from './skill-level.service';

@Injectable({providedIn: 'root'})
export class SkillService extends CachedEntityService<Skill> {
  protected readonly endpointFormat = 'skills/:id:';

  constructor(
    http: HttpClient,
    private levels: SkillLevelService,
  ) {
    super(http, API_URL);
    this.mapping.addKeys('id', 'code', 'name', 'description', 'archived', {
      keys: 'levels',
      toEntityOp: (data: {levels?: object[]}, _key: string, skill: Skill) => {
        skill.levelsCache.clear();
        for (const json of data.levels ?? []) {
          const level = this.levels.cache.getOrCreate(json['id'], this.levels, json);
          level.skill = skill;
          skill.levelsCache.add(level);
        }
      },
    });
  }

  public createInstanceFrom(): Skill {
    return new Skill();
  }
}
