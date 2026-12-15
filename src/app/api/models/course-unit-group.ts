import {Entity} from 'ngx-entity-service';

export class CourseUnitGroup extends Entity {
  id: number;
  name = '';
  minUnits = 1;
  position = 0;
}

// The API identifies a course placement by its definition, rather than a row id.
