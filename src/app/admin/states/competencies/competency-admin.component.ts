import {NgxSkeletonLoaderModule} from 'ngx-skeleton-loader';
import {CommonModule} from '@angular/common';
import {ChangeDetectionStrategy, Component, OnDestroy, OnInit, ViewChild} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatTabChangeEvent, MatTabsModule} from '@angular/material/tabs';
import {ActivatedRoute, Router} from '@angular/router';
import {Subscription, finalize, forkJoin} from 'rxjs';
import {Course} from 'src/app/api/models/course';
import {Skill, SkillFramework} from 'src/app/api/models/skills';
import {Unit} from 'src/app/api/models/unit';
import {UnitDefinition} from 'src/app/api/models/unit-definition';
import {CompetencyService} from 'src/app/api/services/competency.service';
import {UnitService} from 'src/app/api/services/unit.service';
import {AlertService} from 'src/app/common/services/alert.service';
import {TabManagementBase} from 'src/app/common/tabs/tab-management';
import {CourseUnitsTableComponent} from './course-units-table.component';
import {CurriculumCsvComponent} from './curriculum-csv.component';
import {SkillLevelPickerComponent} from './skill-level-picker.component';
import {StudentClaimCapsComponent} from './student-claim-caps.component';

type CompetencyAdminTabKey = 'courses' | 'unit-definitions';

interface CompetencyAdminTab {
  label: string;
  routeSegment: CompetencyAdminTabKey;
}

@Component({
  selector: 'f-competency-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatTabsModule,
    NgxSkeletonLoaderModule,
    CourseUnitsTableComponent,
    CurriculumCsvComponent,
    SkillLevelPickerComponent,
    StudentClaimCapsComponent,
  ],
  templateUrl: './competency-admin.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class CompetencyAdminComponent
  extends TabManagementBase<CompetencyAdminTab>
  implements OnInit, OnDestroy
{
  @ViewChild(CourseUnitsTableComponent) courseUnitsTable?: CourseUnitsTableComponent;

  public readonly tabs: CompetencyAdminTab[] = [
    {label: 'Courses and majors', routeSegment: 'courses'},
    {label: 'Unit definitions', routeSegment: 'unit-definitions'},
  ];

  public currentTab: CompetencyAdminTab = this.tabs[0];
  protected readonly routeSegment = 'curriculum';
  loading = true;
  frameworks: SkillFramework[] = [];
  courses: Course[] = [];
  unitDefinitions: UnitDefinition[] = [];
  units: Unit[] = [];
  course: Course = this.blankCourse();
  unitDefinition: UnitDefinition = this.blankUnitDefinition();
  courseLevels: Record<number, number | null> = {};
  unitLevels: Record<number, number | null> = {};
  selectedUnitIds: number[] = [];
  unitSkillUpdateId: number | null = null;
  linkingUnits = false;
  courseOpen = false;
  unitDefinitionOpen = false;
  courseFilter = '';
  unitDefinitionFilter = '';
  saving = false;
  error = '';
  message = '';

  private paramSubscription?: Subscription;
  private routeId: number | null = null;

  constructor(
    route: ActivatedRoute,
    router: Router,
    private competencies: CompetencyService,
    private unitsService: UnitService,
    private alerts: AlertService,
  ) {
    super(route, router);
  }

  ngOnInit(): void {
    this.paramSubscription = this.route.paramMap.subscribe((params) => {
      const previousTab = this.currentTab;
      this.updateCurrentTabFromState(params.get('tab'));
      if (this.currentTab !== previousTab) {
        this.clearEditors();
      }
      const id = Number(params.get('id'));
      this.routeId = Number.isInteger(id) && id > 0 ? id : null;
      if (!this.loading) {
        this.applyRouteSelection();
      }
    });
    this.reload();
  }

  ngOnDestroy(): void {
    this.paramSubscription?.unsubscribe();
  }

  override onTabChange(event: Pick<MatTabChangeEvent, 'index'>): void {
    const tab = this.visibleTabs[event.index];
    if (tab && tab !== this.currentTab) {
      this.router.navigate(this.selectionRoute(tab.routeSegment), {replaceUrl: true});
    }
  }

  openCourse(id: number): void {
    if (this.curriculumSaving) {
      return;
    }
    this.router.navigate(this.selectionRoute('courses', id));
  }

  openUnitDefinition(id: number): void {
    this.router.navigate(this.selectionRoute('unit-definitions', id));
  }

  get allSkills(): Skill[] {
    return this.frameworks.flatMap((framework) =>
      framework.skills.filter(
        (skill) => !!this.unitLevels[skill.id] || (!framework.archived && !skill.archived),
      ),
    );
  }

  get courseSkills(): Skill[] {
    return this.frameworks
      .filter((framework) => this.course.frameworkIds.includes(framework.id))
      .flatMap((framework) =>
        framework.skills.filter(
          (skill) => !!this.courseLevels[skill.id] || (!framework.archived && !skill.archived),
        ),
      );
  }

  get filteredCourses(): Course[] {
    return this.courses.filter((course) => this.matches(course, this.courseFilter));
  }

  get filteredUnitDefinitions(): UnitDefinition[] {
    return this.unitDefinitions.filter((definition) =>
      this.matches(definition, this.unitDefinitionFilter),
    );
  }

  get linkedUnits(): Unit[] {
    return this.unitsFor(this.unitDefinition.id);
  }

  // Offerings must share the definition's code; ones already on this version are listed above.
  get assignableUnits(): Unit[] {
    return this.units.filter(
      (unit) =>
        unit.code === this.unitDefinition.code && unit.unitDefinitionId !== this.unitDefinition.id,
    );
  }

  get selectedUnitsForLink(): Unit[] {
    return this.units.filter((unit) => this.selectedUnitIds.includes(unit.id));
  }

  unitsFor(definitionId?: number): Unit[] {
    return this.unitDefinitions.find((definition) => definition.id === definitionId)?.units ?? [];
  }

  versionOf(unit: Unit): string | undefined {
    return unit.unitDefinition?.version;
  }

  reloadAfterImport(): void {
    this.error = '';
    this.message = '';
    this.loading = true;
    this.clearEditors();
    this.reload();
  }

  reload(): void {
    forkJoin({
      frameworks: this.competencies.frameworks(),
      courses: this.competencies.courses(),
      definitions: this.competencies.unitDefinitions(),
      units: this.unitsService.fetchAll(undefined, {
        cache: this.unitsService.cache,
        params: {include_in_active: true},
      }),
    }).subscribe({
      next: ({frameworks, courses, definitions, units}) => {
        this.frameworks = frameworks;
        this.courses = courses;
        this.unitDefinitions = definitions;
        this.units = units;
        if (this.loading) {
          this.loading = false;
          this.applyRouteSelection();
        }
      },
      error: () => {
        this.error = 'Could not load competency curriculum.';
        this.loading = false;
      },
    });
  }

  selectCourse(id: number): void {
    const selected = this.courses.find((course) => course.id === id);
    if (selected) {
      this.course = selected.copy();
      this.courseLevels = Object.fromEntries(
        selected.requiredSkills.map((level) => [level.skillId, level.id]),
      );
      this.courseOpen = true;
    }
  }

  newCourse(): void {
    if (this.curriculumSaving) {
      return;
    }
    this.course = this.blankCourse();
    this.courseLevels = {};
    this.courseOpen = true;
    this.router.navigate(this.selectionRoute('courses'));
  }

  saveCourse(): void {
    this.saving = true;
    this.error = '';
    const draft = this.course;
    const visibleSkillIds = new Set(this.courseSkills.map((skill) => skill.id));
    const levelIds = Object.entries(this.courseLevels)
      .filter(([skillId]) => visibleSkillIds.has(Number(skillId)))
      .map(([, id]) => id)
      .filter((id): id is number => id !== null);
    this.competencies.saveCourse(draft, levelIds).subscribe({
      next: (saved) => {
        if (draft === this.course) {
          this.course = saved.copy();
          if (!draft.id) {
            this.router.navigate(this.selectionRoute('courses', saved.id), {replaceUrl: true});
          }
        }
        this.message = 'Course saved.';
        this.saving = false;
        this.reload();
      },
      error: (error: unknown) => {
        this.error =
          typeof error === 'string' && error
            ? error
            : 'Could not save course. Check its version, frameworks and skill levels.';
        this.saving = false;
      },
    });
  }

  // Keep unsaved form edits; only the unit placement came back from the server.
  courseUnitsChanged(saved: Course): void {
    if (saved.id !== this.course.id) {
      return;
    }
    this.course.units = [...saved.units];
    this.course.unitGroupsCache.clear();
    saved.unitGroups.forEach((group) => this.course.unitGroupsCache.add(group));
    this.course = this.course.copy();
  }

  saveUnitSkillLevel(definition: UnitDefinition, skillId: number, levelId: number | null): void {
    if (this.saving || this.unitSkillUpdateId !== null) {
      return;
    }
    this.unitSkillUpdateId = definition.id;
    // Keep showing the saved level until the server confirms the change.
    this.competencies
      .setUnitSkillLevel(definition.id, skillId, levelId)
      .pipe(finalize(() => (this.unitSkillUpdateId = null)))
      .subscribe({
        next: (saved) => {
          this.unitDefinitionChanged(saved, skillId);
          const action = levelId === null ? 'cleared' : 'saved';
          this.alerts.success(`Skill level ${action} for ${saved.code}.`);
        },
        error: () => this.alerts.error(`Could not update the skill level for ${definition.code}.`),
      });
  }

  private unitDefinitionChanged(saved: UnitDefinition, skillId: number): void {
    this.unitDefinitions = this.unitDefinitions.map((definition) =>
      definition.id === saved.id ? saved : definition,
    );
    if (this.unitDefinition.id === saved.id) {
      const previousLevel = this.unitDefinition.requiredSkills.find(
        (level) => level.skillId === skillId,
      );
      if (this.unitLevels[skillId] === previousLevel?.id) {
        const savedLevel = saved.requiredSkills.find((level) => level.skillId === skillId);
        if (savedLevel) {
          this.unitLevels[skillId] = savedLevel.id;
        } else {
          delete this.unitLevels[skillId];
        }
      }
      this.unitDefinition.requiredSkills = [...saved.requiredSkills];
    }
  }

  selectUnitDefinition(id: number): void {
    const selected = this.unitDefinitions.find((definition) => definition.id === id);
    if (selected) {
      this.unitDefinition = selected.copy();
      this.unitLevels = Object.fromEntries(
        selected.requiredSkills.map((level) => [level.skillId, level.id]),
      );
      this.selectedUnitIds = [];
      this.unitDefinitionOpen = true;
    }
  }

  newUnitDefinition(): void {
    this.unitDefinition = this.blankUnitDefinition();
    this.unitLevels = {};
    this.selectedUnitIds = [];
    this.unitDefinitionOpen = true;
    this.router.navigate(this.selectionRoute('unit-definitions'));
  }

  saveUnitDefinition(): void {
    if (this.saving || this.unitSkillUpdateId === this.unitDefinition.id) {
      return;
    }
    this.saving = true;
    this.error = '';
    const draft = this.unitDefinition;
    const levelIds = Object.values(this.unitLevels).filter((id): id is number => id !== null);
    this.competencies.saveUnitDefinition(draft, levelIds).subscribe({
      next: (saved) => {
        if (draft === this.unitDefinition) {
          this.unitDefinition = saved.copy();
          if (!draft.id) {
            this.router.navigate(this.selectionRoute('unit-definitions', saved.id), {
              replaceUrl: true,
            });
          }
        }
        this.message = 'Unit definition saved.';
        this.saving = false;
        this.reload();
      },
      error: () => {
        this.error = 'Could not save unit definition. Check its code, version and skill levels.';
        this.saving = false;
      },
    });
  }

  linkUnits(dialog: HTMLDialogElement): void {
    const definitionId = this.unitDefinition.id;
    if (!this.selectedUnitIds.length || !definitionId || this.linkingUnits) {
      return;
    }
    if (this.selectedUnitsForLink.some((unit) => !!unit.unitDefinitionId)) {
      dialog.showModal();
      return;
    }
    this.persistUnitLinks();
  }

  confirmLinkUnits(dialog: HTMLDialogElement): void {
    dialog.close();
    this.persistUnitLinks();
  }

  private persistUnitLinks(): void {
    const definitionId = this.unitDefinition.id;
    if (!definitionId || !this.selectedUnitIds.length || this.linkingUnits) {
      return;
    }
    this.linkingUnits = true;
    this.error = '';
    this.message = '';
    forkJoin(
      this.selectedUnitIds.map((unitId) => this.competencies.assignUnit(unitId, definitionId)),
    ).subscribe({
      next: () => {
        this.message = 'Offerings linked to this version.';
        this.selectedUnitIds = [];
        this.linkingUnits = false;
        this.reload();
      },
      error: () => {
        this.error = 'Could not link every offering. Review the links before trying again.';
        this.selectedUnitIds = [];
        this.linkingUnits = false;
        this.reload();
      },
    });
  }

  unlinkUnit(unit: Unit): void {
    this.competencies.unassignUnit(unit.id).subscribe({
      next: () => {
        this.message = `${unit.name} unlinked from this version.`;
        this.reload();
      },
      error: () => (this.error = 'Could not unlink offering.'),
    });
  }

  private selectionRoute(tab: CompetencyAdminTabKey, id?: number): unknown[] {
    return ['/admin', this.routeSegment, tab, ...(id ? [id] : [])];
  }

  private get curriculumSaving(): boolean {
    return (
      this.saving ||
      this.linkingUnits ||
      this.unitSkillUpdateId !== null ||
      !!this.courseUnitsTable?.busy
    );
  }

  private clearEditors(): void {
    this.courseOpen = false;
    this.course = this.blankCourse();
    this.courseLevels = {};
    this.unitDefinitionOpen = false;
    this.unitDefinition = this.blankUnitDefinition();
    this.unitLevels = {};
    this.selectedUnitIds = [];
  }

  // Unsaved new records stay open when the URL has no id; saved ones close.
  private applyRouteSelection(): void {
    const id = this.routeId;
    if (this.currentTab.routeSegment === 'courses') {
      if (id && id !== this.course.id) {
        this.selectCourse(id);
      } else if (!id && this.course.id) {
        this.courseOpen = false;
        this.course = this.blankCourse();
      }
    } else if (this.currentTab.routeSegment === 'unit-definitions') {
      if (id && id !== this.unitDefinition.id) {
        this.selectUnitDefinition(id);
      } else if (!id && this.unitDefinition.id) {
        this.unitDefinitionOpen = false;
        this.unitDefinition = this.blankUnitDefinition();
      }
    }
  }

  private matches(item: {code: string; name: string}, filter: string): boolean {
    const query = filter.trim().toLowerCase();
    return (
      !query || item.code.toLowerCase().includes(query) || item.name.toLowerCase().includes(query)
    );
  }

  private blankCourse(): Course {
    return new Course();
  }

  private blankUnitDefinition(): UnitDefinition {
    return new UnitDefinition();
  }
}
