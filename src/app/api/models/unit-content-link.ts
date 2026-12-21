import {Entity} from 'ngx-entity-service';
import type {Unit} from './unit';

export type TaskContentContext = 'task_definition' | 'task_definition_resource';
export type UnitContentContextType = 'grade' | 'grade_overview' | TaskContentContext;

export interface ContentRoute {
  route: string;
  unitContentSiteId: number | null;
}

export function defaultTaskSheetRoute(abbreviation: string): string {
  return `/tasks/${abbreviation}`;
}

export function normalizeContentRoute(route: string): string {
  return `/${(route ?? '').replace(/^\/+|\/+$/g, '')}`;
}

export class UnitContentSite extends Entity {
  id: number;
  unitId: number;
  name: string;
  originalFilename: string;
  rootDir: string;
  contentVersion: string;
  rootDirOptions: string[];
  filePaths: string[];
  isMain: boolean;
  createdAt: string;
  updatedAt: string;

  constructor(json?: Partial<UnitContentSite>) {
    super();
    Object.assign(this, json);
  }
}

export class UnitContentLink extends Entity {
  id?: number;
  unit: Unit;
  unitId?: number;
  unitContentSiteId: number;
  contextType: UnitContentContextType;
  contextKey: string;
  route: string;
  site?: UnitContentSite;

  constructor(unit?: Unit) {
    super();
    this.unit = unit;
  }
}
