import {Entity} from 'ngx-entity-service';
import {Tutorial, Unit} from '../doubtfire-model';

export class TutorialStream extends Entity {
  id: number;
  name: string;
  abbreviation: string;
  activityType: string;
  category: 'unclassified' | 'timetable' | 'feedback';

  public override get key(): string {
    return this.abbreviation;
  }

  public get description(): string {
    return `${this.abbreviation}: ${this.name}`;
  }

  public tutorialsIn(unit: Unit): Tutorial[] {
    return unit.tutorials.filter((tutorial) => tutorial.tutorialStream === this);
  }
}
