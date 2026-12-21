import {Routes, UrlMatchResult, UrlSegment} from '@angular/router';
import {EditProfileComponent} from './account/edit-profile/edit-profile.component';
import {UserSkillsComponent} from './account/user-skills/user-skills.component';
import {InstitutionSettingsComponent} from './admin/institution-settings/institution-settings.component';
import {CompetencyAdminComponent} from './admin/states/competencies/competency-admin.component';
import {FUnitsComponent} from './admin/states/units/units.component';
import {FUsersComponent} from './admin/states/users/users.component';
import {roleWhitelistGuard} from './common/guards/role-whitelist.guard';
import {ScormPlayerComponent} from './common/scorm-player/scorm-player.component';
import {SubmissionFilesDownloadComponent} from './common/submission-files-download/submission-files-download.component';
import {SuccessCloseComponent} from './common/success-close/success-close.component';
import {TimeoutComponent} from './errors/states/timeout/timeout.component';
import {UnauthorisedComponent} from './errors/states/unauthorised/unauthorised.component';
import {AcceptEulaComponent} from './eula/accept-eula/accept-eula.component';
import {HomeComponent} from './home/states/home/home.component';
import {LtiDashboardComponent} from './home/states/lti-dashboard/lti-dashboard.component';
import {LtiUnitLinkComponent} from './home/states/lti-unit-link/lti-unit-link.component';
import {openStudentModule} from './home/states/student-modules/open-student-module.resolver';
import {StudentModulesComponent} from './home/states/student-modules/student-modules.component';
import {NotificationSettingsComponent} from './notifications/notification-settings/notification-settings.component';
import {NotificationsComponent} from './notifications/notifications.component';
import {resolveProject} from './projects/project.resolver';
import {UnitContentViewerComponent} from './projects/states/content/unit-content-viewer.component';
import {ProjectDashboardComponent} from './projects/states/dashboard/project-dashboard/project-dashboard.component';
import {ProjectGroupsStateComponent} from './projects/states/groups/project-groups-state.component';
import {JplagReportViewerComponent} from './projects/states/jplag/jplag-report-viewer.component';
import {ProjectPlanComponent} from './projects/states/plan/project-plan.component';
import {PortfolioStateComponent} from './projects/states/portfolio/portfolio-state.component';
import {ProjectRootStateComponent} from './projects/states/project-root-state.component';
import {ProjectSkillsComponent} from './projects/states/skills/project-skills.component';
import {TutorDiscussionComponent} from './projects/states/tutor-discussion/tutor-discussion.component';
import {TutorialRoomComponent} from './projects/states/tutorial-room/tutorial-room.component';
import {TutorialsComponent} from './projects/states/tutorials/tutorials.component';
import {SignInComponent} from './sessions/states/sign-in/sign-in.component';
import {UnitAnalyticsComponent} from './units/states/analytics/unit-analytics-route.component';
import {UnitAdminStateComponent} from './units/states/edit/unit-admin-state.component';
import {UnitGroupsComponent} from './units/states/groups/unit-groups/unit-groups.component';
import {PortfoliosComponent} from './units/states/portfolios/portfolios.component';
import {RolloverComponent} from './units/states/rollover/rollover.component';
import {StudentsListComponent} from './units/states/students-list/students-list.component';
import {UnitTaskInboxStateComponent} from './units/states/tasks/inbox/unit-task-inbox-state.component';
import {StaffGrantExtensionComponent} from './units/states/tasks/staff-grant-extension/staff-grant-extension.component';
import {TutorialSessionComponent} from './units/states/tutorial-session/tutorial-session.component';
import {UnitDashboardComponent} from './units/states/unit-dashboard/unit-dashboard.component';
import {UnitTutorialTimetableComponent} from './units/states/unit-tutorial-timetable/unit-tutorial-timetable.component';
import {TaskViewerStateComponent} from './units/task-viewer/task-viewer-state.component';
import {resolveUnitCodeContent} from './units/unit-code-content.guard';
import {UnitRootStateComponent} from './units/unit-root-state.component';
import {resolveUnit} from './units/unit.resolver';
import {WelcomeComponent} from './welcome/welcome.component';

// One route for every tab and selection so the page is reused instead of recreated.
function competencyAdminRouteMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (
    segments.length < 2 ||
    segments.length > 4 ||
    segments[0].path !== 'admin' ||
    segments[1].path !== 'curriculum'
  ) {
    return null;
  }

  const [tab, id] = segments.slice(2);
  return {
    consumed: segments,
    posParams: {...(tab ? {tab} : {}), ...(id ? {id} : {})},
  };
}

function unitContentRouteMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments[0]?.path !== 'content') {
    return null;
  }

  const contentRoute = segments
    .slice(1)
    .map((segment) => segment.path)
    .join('/');

  return {
    consumed: segments,
    posParams: contentRoute ? {contentRoute: new UrlSegment(contentRoute, {})} : {},
  };
}

function unitCodeContentRouteMatcher(segments: UrlSegment[]): UrlMatchResult | null {
  if (segments.length < 2 || segments[1].path !== 'content') {
    return null;
  }

  return {
    consumed: segments,
    posParams: {
      unitCode: segments[0],
    },
  };
}

export const routes: Routes = [
  {path: '', pathMatch: 'full', redirectTo: 'home'},
  {path: 'home', component: HomeComponent},
  {path: 'floor-plan', pathMatch: 'full', redirectTo: 'admin/institution-settings/campuses'},
  {
    path: 'modules/:moduleId',
    component: StudentModulesComponent,
    canActivate: [roleWhitelistGuard],
    resolve: {project: openStudentModule},
    data: {roleWhitelist: ['Student', 'Tutor', 'Convenor', 'Admin', 'Auditor']},
  },
  {path: 'sign_in', component: SignInComponent},
  {path: 'welcome', component: WelcomeComponent},
  {path: 'unauthorised', component: UnauthorisedComponent},
  {path: 'timeout', component: TimeoutComponent},
  {path: 'success-close', component: SuccessCloseComponent},
  {path: 'edit_profile', component: EditProfileComponent},
  {
    path: 'users/:userId/skills',
    component: UserSkillsComponent,
    canActivate: [roleWhitelistGuard],
    data: {roleWhitelist: ['Student', 'Tutor', 'Convenor', 'Admin', 'Auditor']},
  },
  {path: 'notifications', component: NotificationsComponent},
  {path: 'notifications/settings', component: NotificationSettingsComponent},
  {path: 'eula', component: AcceptEulaComponent},
  {path: 'lti', component: LtiDashboardComponent},
  {path: 'lti/link', component: LtiUnitLinkComponent},
  {
    path: 'jplag-report-viewer',
    component: JplagReportViewerComponent,
    canActivate: [roleWhitelistGuard],
    data: {standalone: true, roleWhitelist: ['Tutor', 'Convenor', 'Admin']},
  },
  {
    path: 'projects/:projectId/task_def_id/:taskDefId/scorm-player/normal',
    component: ScormPlayerComponent,
    data: {mode: 'normal'},
  },
  {
    path: 'projects/:projectId/task_def_id/:taskDefId/scorm-player/review/:testAttemptId',
    component: ScormPlayerComponent,
    data: {mode: 'review'},
  },
  {
    path: 'task_def_id/:taskDefId/preview-scorm',
    component: ScormPlayerComponent,
    data: {mode: 'preview'},
  },
  {
    path: 'projects/:projectId/task_def_id/:taskDefId/submission_files/download',
    component: SubmissionFilesDownloadComponent,
  },
  {
    path: 'projects/:projectId/portfolio/additional_files/download',
    component: SubmissionFilesDownloadComponent,
    data: {portfolioAdditionalFiles: true},
  },
  {path: 'view-all-units', component: FUnitsComponent, data: {mode: 'tutor'}},
  {
    path: 'observe/units',
    component: FUnitsComponent,
    canActivate: [roleWhitelistGuard],
    data: {mode: 'observer', requiredCapability: 'observeAllUnits'},
  },
  {path: 'view-all-projects', component: FUnitsComponent, data: {mode: 'student'}},
  {
    path: 'admin/units',
    component: FUnitsComponent,
    canActivate: [roleWhitelistGuard],
    data: {
      mode: 'admin',
      roleWhitelist: ['Admin', 'Auditor', 'Convenor'],
      requiredCapability: 'observeAllUnits',
    },
  },
  {
    path: 'admin/modules',
    component: FUnitsComponent,
    canActivate: [roleWhitelistGuard],
    data: {mode: 'modules', roleWhitelist: ['Admin', 'Convenor']},
  },
  {
    matcher: competencyAdminRouteMatcher,
    component: CompetencyAdminComponent,
    canActivate: [roleWhitelistGuard],
    data: {roleWhitelist: ['Admin']},
  },
  {
    path: 'admin/users',
    component: FUsersComponent,
    canActivate: [roleWhitelistGuard],
    data: {roleWhitelist: ['Admin', 'Auditor']},
  },
  {
    path: 'admin/institution-settings',
    component: InstitutionSettingsComponent,
    canActivate: [roleWhitelistGuard],
    data: {roleWhitelist: ['Admin', 'Auditor']},
  },
  {
    path: 'admin/institution-settings/campuses/:campusId/locations/:buildingId',
    loadComponent: () =>
      import('./admin/institution-settings/rooms/building-locations.component').then(
        (module) => module.BuildingLocationsComponent,
      ),
    canActivate: [roleWhitelistGuard],
    data: {roleWhitelist: ['Admin']},
  },
  {
    path: 'admin/institution-settings/campuses/:campusId/locations',
    loadComponent: () =>
      import('./admin/institution-settings/rooms/campus-locations.component').then(
        (module) => module.CampusLocationsComponent,
      ),
    canActivate: [roleWhitelistGuard],
    data: {roleWhitelist: ['Admin']},
  },
  {
    path: 'admin/institution-settings/rooms',
    pathMatch: 'full',
    redirectTo: 'admin/institution-settings/campuses',
  },
  {
    path: 'admin/institution-settings/:tab',
    component: InstitutionSettingsComponent,
    canActivate: [roleWhitelistGuard],
    data: {roleWhitelist: ['Admin', 'Auditor']},
  },
  {
    path: 'tutor-discussion',
    component: TutorDiscussionComponent,
    canActivate: [roleWhitelistGuard],
    data: {task: 'Discussion', roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor']},
  },
  {
    path: 'tutor-attendance',
    component: TutorDiscussionComponent,
    canActivate: [roleWhitelistGuard],
    data: {
      attendance: true,
      task: 'Check-in',
      roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
    },
  },
  {
    matcher: unitCodeContentRouteMatcher,
    component: UnitContentViewerComponent,
    canActivate: [resolveUnitCodeContent],
  },
  {
    path: 'units',
    children: [
      {path: '', pathMatch: 'full', redirectTo: '/home'},
      {
        path: ':unitId',
        component: UnitRootStateComponent,
        resolve: {
          unit: resolveUnit,
        },
        children: [
          {path: '', pathMatch: 'full', redirectTo: 'dashboard'},
          {
            path: 'dashboard',
            component: UnitDashboardComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Dashboard',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'analytics',
            component: UnitAnalyticsComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Unit Analytics',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'analytics/:tab',
            component: UnitAnalyticsComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Unit Analytics',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'students/groups',
            component: UnitGroupsComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Student Groups',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'students/portfolios',
            component: PortfoliosComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Student Portfolios',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'students/portfolios/:projectId',
            component: PortfoliosComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Student Portfolios',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'students/portfolios/:projectId/:tab',
            component: PortfoliosComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Student Portfolios',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'students/portfolios/:projectId/:tab/:taskAbbreviation',
            component: PortfoliosComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              task: 'Student Portfolios',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'tutorials',
            component: UnitTutorialTimetableComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Tutorials', roleWhitelist: ['Admin', 'Tutor', 'Convenor']},
          },
          {
            path: 'tutorial-sessions/:sessionId',
            component: TutorialSessionComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Tutorial session', roleWhitelist: ['Admin', 'Tutor', 'Convenor']},
          },
          {
            path: 'students',
            component: StudentsListComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Student List', roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor']},
          },
          {
            matcher: unitContentRouteMatcher,
            component: UnitContentViewerComponent,
            data: {task: 'Unit Content'},
          },
          {
            path: 'admin',
            component: UnitAdminStateComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Unit Administration', roleWhitelist: ['Convenor', 'Admin', 'Auditor']},
          },
          {
            path: 'admin/:tab',
            component: UnitAdminStateComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Unit Administration', roleWhitelist: ['Convenor', 'Admin', 'Auditor']},
          },
          {
            path: 'rollover',
            component: RolloverComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Unit Rollover', roleWhitelist: ['Convenor', 'Admin', 'Auditor']},
          },
          {
            path: 'discussion',
            component: TutorDiscussionComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Discussion', roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor']},
          },
          {
            path: 'check-in',
            component: TutorDiscussionComponent,
            canActivate: [roleWhitelistGuard],
            data: {
              attendance: true,
              task: 'Check-in',
              roleWhitelist: ['Admin', 'Auditor', 'Tutor', 'Convenor'],
            },
          },
          {
            path: 'task-extensions',
            component: StaffGrantExtensionComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Task Extensions', roleWhitelist: ['Tutor', 'Convenor', 'Admin']},
          },
          {
            path: 'task-extensions/:taskAbbreviation',
            component: StaffGrantExtensionComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Task Extensions', roleWhitelist: ['Tutor', 'Convenor', 'Admin']},
          },
          {
            path: 'tasks',
            pathMatch: 'full',
            component: TaskViewerStateComponent,
            data: {task: 'Task Lists', roleWhitelist: ['Convenor', 'Admin', 'Auditor', 'Tutor']},
            canActivate: [roleWhitelistGuard],
          },
          {
            path: 'tasks',
            canActivate: [roleWhitelistGuard],
            data: {roleWhitelist: ['Convenor', 'Admin', 'Auditor', 'Tutor']},

            children: [
              {path: '', pathMatch: 'full', redirectTo: 'inbox'},
              {
                path: 'inbox',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'inbox', task: 'Task Inbox'},
              },
              {
                path: 'inbox/:studentId/:taskDefAbbr',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'inbox', task: 'Task Inbox'},
              },
              {
                path: 'definition',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'definition', task: 'Task Explorer'},
              },
              {
                path: 'definition/:studentId/:taskDefAbbr',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'definition', task: 'Task Explorer'},
              },
              {
                path: 'moderation',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'moderation', task: 'Task Moderation'},
              },
              {
                path: 'moderation/:studentId/:taskDefAbbr',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'moderation', task: 'Task Moderation'},
              },
              {
                path: 'overflow',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'overflow', task: 'Task Overflow'},
              },
              {
                path: 'overflow/:studentId/:taskDefAbbr',
                component: UnitTaskInboxStateComponent,
                data: {routeMode: 'overflow', task: 'Task Overflow'},
              },
            ],
          },
          {
            path: 'tasks/:taskAbbreviation',
            component: TaskViewerStateComponent,
            canActivate: [roleWhitelistGuard],
            data: {task: 'Task Lists', roleWhitelist: ['Convenor', 'Admin', 'Auditor', 'Tutor']},
          },
        ],
      },
    ],
  },
  {
    path: 'projects',
    children: [
      {path: '', pathMatch: 'full', redirectTo: '/home'},
      {
        path: ':projectId',
        component: ProjectRootStateComponent,
        resolve: {
          project: resolveProject,
        },
        children: [
          {path: '', pathMatch: 'full', redirectTo: 'dashboard'},
          {
            path: 'dashboard',
            component: ProjectDashboardComponent,
            data: {task: 'Dashboard'},
          },
          {path: 'skills', component: ProjectSkillsComponent, data: {task: 'Skills'}},
          {
            path: 'dashboard/:taskAbbreviation',
            component: ProjectDashboardComponent,
            data: {task: 'Dashboard'},
          },
          {path: 'plan', component: ProjectPlanComponent, data: {task: 'Plan Tasks'}},
          {
            path: 'portfolio',
            component: PortfolioStateComponent,
            data: {task: 'Portfolio Creation'},
          },
          {path: 'groups', component: ProjectGroupsStateComponent, data: {task: 'Groups List'}},
          {
            path: 'tutorials/:tutorialId/room',
            component: TutorialRoomComponent,
            data: {task: 'Tutorial room'},
          },
          {path: 'tutorials', component: TutorialsComponent, data: {task: 'Tutorials'}},
        ],
      },
    ],
  },
  {path: '**', redirectTo: 'home'},
];
