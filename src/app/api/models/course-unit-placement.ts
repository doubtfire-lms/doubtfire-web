import type {UnitDefinition} from './unit-definition';

// The API identifies a course placement by its definition, rather than a row id.
export class CourseUnitPlacement {
  unitDefinitionId: number;
  courseUnitGroupId: number | null = null;
  definition?: UnitDefinition;
}
