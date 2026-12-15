import {describe, expect, it} from 'vitest';
import {Project} from 'src/app/api/models/project';
import {HomeComponent} from './home.component';

describe('HomeComponent study units', () => {
  it('sorts teaching projects when an open module has been added to the project cache', () => {
    const home = new HomeComponent(
      {ExternalName: 'OnTrack'} as never,
      {} as never,
      {currentUser: {firstName: 'Student'}} as never,
      {} as never,
      {showDate: () => ''} as never,
      {} as never,
    );
    const module = {
      unit: {code: 'GIT', learningModule: true, myRole: 'Student', isActive: true},
    } as Project;
    const earlier = {
      unit: {code: 'FIT1045', myRole: 'Student', startDate: new Date(2025, 1, 1)},
    } as Project;
    const later = {
      unit: {code: 'FIT1234', myRole: 'Student', isActive: true, startDate: new Date(2026, 1, 1)},
    } as Project;

    home.projectsLoaded([earlier, module, later]);
    expect(home.projects).toEqual([later, earlier]);
    expect(home.hasActiveEnrolments).toBe(true);

    home.projectsLoaded([module]);
    expect(home.projects).toEqual([]);
    expect(home.hasActiveEnrolments).toBe(false);
  });
});
