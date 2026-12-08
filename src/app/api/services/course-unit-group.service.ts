import {CachedEntityService} from 'ngx-entity-service';
import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {CourseUnitGroup} from 'src/app/api/models/course-unit-group';
import API_URL from 'src/app/config/constants/apiUrl';

@Injectable({providedIn: 'root'})
export class CourseUnitGroupService extends CachedEntityService<CourseUnitGroup> {
  protected readonly endpointFormat = 'courses/:courseId:/unit_groups/:id:';

  constructor(http: HttpClient) {
    super(http, API_URL);
    this.mapping.addKeys('id', 'name', 'minUnits', 'position');
  }

  public createInstanceFrom(): CourseUnitGroup {
    return new CourseUnitGroup();
  }
}
