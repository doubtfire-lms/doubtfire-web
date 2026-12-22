import {Entity} from 'ngx-entity-service';

interface ProgramUnit {
  id: number;
  code: string;
  name: string;
  start_date: string;
}

export interface ProgramGroupRule {
  id: number;
  name: string;
  groups: {id: number; name: string}[];
  enabled: boolean;
  unassigned?: {id: number; code: string; count: number}[];
  initial_group_id: number | null;
  advance_from_id: number | null;
  advance_to_id: number | null;
}

export class Program extends Entity {
  id: number;
  parent: ProgramUnit | null;
  definition: {id: number; name: string} | null;
  children: ProgramUnit[] = [];
  available: ProgramUnit[] = [];
  rules: ProgramGroupRule[] = [];
}

export class ProgramInboxItem extends Entity {
  id: number;
  unitId: number;
  unitCode: string;
  unitName: string;
  studentId: number;
  studentName: string;
  taskName: string;
  abbreviation: string;
  sourceId: number | null;
  taskDefinitionId: number;
  status: string;
  waitingSince: string;
  pinned: boolean;
  numNewComments: number;
  groups: string[] = [];

  get filterKey(): string {
    return this.sourceId ? 'program-' + this.sourceId : 'unit-' + this.taskDefinitionId;
  }
}
