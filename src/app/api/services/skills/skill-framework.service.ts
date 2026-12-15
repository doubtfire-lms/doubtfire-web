import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {SkillFramework} from 'src/app/api/models/skills';
import API_URL from 'src/app/config/constants/apiUrl';
import {SkillService} from './skill.service';

@Injectable({providedIn: 'root'})
export class SkillFrameworkService extends CachedEntityService<SkillFramework> {
  protected readonly endpointFormat = 'skill_frameworks/:id:';

  constructor(
    http: HttpClient,
    private skills: SkillService,
  ) {
    super(http, API_URL);
    this.mapping.addKeys('id', 'code', 'name', 'version', 'description', 'archived', {
      keys: 'skills',
      toEntityOp: (data: {skills?: object[]}, _key: string, framework: SkillFramework) => {
        framework.skillsCache.clear();
        for (const json of data.skills ?? []) {
          const skill = this.skills.cache.getOrCreate(json['id'], this.skills, json);
          skill.framework = framework;
          framework.skillsCache.add(skill);
        }
      },
    });
  }

  public createInstanceFrom(): SkillFramework {
    return new SkillFramework();
  }
}
