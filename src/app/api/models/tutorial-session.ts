import {Entity} from 'ngx-entity-service';

export class TutorialSession extends Entity {
  id: number;
  tutorialId: number;
  roomId: number | null;
  roomLayoutId: number | null;
  // The campus-local Monday is a calendar date, independent of the viewer's timezone.
  weekStartOn: string;
  openedAt: Date;
  startedAt: Date | null;
  startsAt: Date | null;
  endsAt: Date | null;
  tutorAccessible: boolean;
  queueOpen: boolean;
  tables: TutorialSessionTable[] = [];
  participants: TutorialSessionParticipant[] = [];
}

export class TutorialSessionParticipant extends Entity {
  id: number;
  userId: number;
  name: string;
  role: 'tutor' | 'student';
  personalQueueOpen?: boolean;
}

export class TutorialSessionTable extends Entity {
  id: number;
  roomTableId: number | null;
  label: string;
  x: number;
  y: number;
  access: 'open' | 'assigned_only' | 'closed';
}
