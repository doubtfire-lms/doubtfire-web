import {NgxSkeletonLoaderModule} from 'ngx-skeleton-loader';
import {CommonModule} from '@angular/common';
import {HttpClient} from '@angular/common/http';
import {ChangeDetectionStrategy, Component, OnDestroy, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatTabsModule} from '@angular/material/tabs';
import {ActivatedRoute, Router} from '@angular/router';
import {Subscription, forkJoin} from 'rxjs';
import {
  CompetencyService,
  CourseDto,
  FrameworkDto,
  SkillDto,
  UnitDefinitionDto,
} from 'src/app/api/services/competency.service';
import {TabManagementBase} from 'src/app/common/tabs/tab-management';
import API_URL from 'src/app/config/constants/apiUrl';
import {CourseUnitsTableComponent} from './course-units-table.component';
import {SkillLevelPickerComponent} from './skill-level-picker.component';

type CompetencyAdminTabKey = 'courses' | 'unit-definitions';

interface CompetencyAdminTab {
  label: string;
  routeSegment: CompetencyAdminTabKey;
}

interface UnitSummary {
  id: number;
  code: string;
  name: string;
  unit_definition_id?: number;
  start_date: string;
  end_date: string;
  active: boolean;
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
    SkillLevelPickerComponent,
  ],
  templateUrl: './competency-admin.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class CompetencyAdminComponent
  extends TabManagementBase<CompetencyAdminTab>
  implements OnInit, OnDestroy
{
  public readonly tabs: CompetencyAdminTab[] = [
    {label: 'Courses and majors', routeSegment: 'courses'},
    {label: 'Unit definitions', routeSegment: 'unit-definitions'},
  ];

  public currentTab: CompetencyAdminTab = this.tabs[0];
  protected readonly routeSegment = 'curriculum';
  loading = true;
  frameworks: FrameworkDto[] = [];
  courses: CourseDto[] = [];
  unitDefinitions: UnitDefinitionDto[] = [];
  units: UnitSummary[] = [];
  course: CourseDto = this.blankCourse();
  unitDefinition: UnitDefinitionDto = this.blankUnitDefinition();
  courseLevels: Record<number, number | null> = {};
  unitLevels: Record<number, number | null> = {};
  selectedUnitIds: number[] = [];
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
    private http: HttpClient,
  ) {
    super(route, router);
  }

  ngOnInit(): void {
    this.paramSubscription = this.route.paramMap.subscribe((params) => {
      this.updateCurrentTabFromState(params.get('tab'));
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

  // Returning to a tab keeps whatever was selected on it.
  protected override tabRoute(tab: CompetencyAdminTab): unknown[] {
    return this.selectionRoute(tab.routeSegment, this.selectedIdFor(tab.routeSegment));
  }

  openCourse(id: number): void {
    this.router.navigate(this.selectionRoute('courses', id));
  }

  openUnitDefinition(id: number): void {
    this.router.navigate(this.selectionRoute('unit-definitions', id));
  }

  get allSkills(): SkillDto[] {
    return this.frameworks.flatMap((framework) =>
      framework.skills.filter(
        (skill) => !!this.unitLevels[skill.id] || (!framework.archived && !skill.archived),
      ),
    );
  }

  get courseSkills(): SkillDto[] {
    return this.frameworks
      .filter((framework) => this.course.framework_ids.includes(framework.id))
      .flatMap((framework) =>
        framework.skills.filter(
          (skill) => !!this.courseLevels[skill.id] || (!framework.archived && !skill.archived),
        ),
      );
  }

  get filteredCourses(): CourseDto[] {
    return this.courses.filter((course) => this.matches(course, this.courseFilter));
  }

  get filteredUnitDefinitions(): UnitDefinitionDto[] {
    return this.unitDefinitions.filter((definition) =>
      this.matches(definition, this.unitDefinitionFilter),
    );
  }

  get linkedUnits(): UnitSummary[] {
    return this.unitsFor(this.unitDefinition.id);
  }

  // Offerings must share the definition's code; ones already on this version are listed above.
  get assignableUnits(): UnitSummary[] {
    return this.units.filter(
      (unit) =>
        unit.code === this.unitDefinition.code &&
        unit.unit_definition_id !== this.unitDefinition.id,
    );
  }

  get selectedUnitsForLink(): UnitSummary[] {
    return this.units.filter((unit) => this.selectedUnitIds.includes(unit.id));
  }

  unitsFor(definitionId?: number): UnitSummary[] {
    return definitionId
      ? this.units.filter((unit) => unit.unit_definition_id === definitionId)
      : [];
  }

  versionOf(unit: UnitSummary): string | undefined {
    return this.unitDefinitions.find((definition) => definition.id === unit.unit_definition_id)
      ?.version;
  }

  reload(): void {
    forkJoin({
      frameworks: this.competencies.frameworks(),
      courses: this.competencies.courses(),
      definitions: this.competencies.unitDefinitions(),
      units: this.http.get<UnitSummary[]>(`${API_URL}/units?include_in_active=true`),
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
      this.course = {
        ...selected,
        framework_ids: [...selected.framework_ids],
      };
      this.courseLevels = Object.fromEntries(
        selected.required_skills.map((level) => [level.skill_id, level.id]),
      );
      this.courseOpen = true;
    }
  }

  newCourse(): void {
    this.course = this.blankCourse();
    this.courseLevels = {};
    this.courseOpen = true;
    this.router.navigate(this.selectionRoute('courses'));
  }

  saveCourse(): void {
    this.saving = true;
    this.error = '';
    const visibleSkillIds = new Set(this.courseSkills.map((skill) => skill.id));
    const levelIds = Object.entries(this.courseLevels)
      .filter(([skillId]) => visibleSkillIds.has(Number(skillId)))
      .map(([, id]) => id)
      .filter((id): id is number => id !== null);
    this.competencies.saveCourse(this.course, levelIds).subscribe({
      next: (saved) => {
        const created = !this.course.id;
        this.course = saved;
        if (created) {
          this.router.navigate(this.selectionRoute('courses', saved.id), {replaceUrl: true});
        }
        this.message = 'Course saved.';
        this.saving = false;
        this.reload();
      },
      error: () => {
        this.error = 'Could not save course. Check its version, frameworks and skill levels.';
        this.saving = false;
      },
    });
  }

  // Keep unsaved form edits; only the unit placement came back from the server.
  courseUnitsChanged(saved: CourseDto): void {
    const units = {unit_groups: saved.unit_groups, units: saved.units};
    this.course = {...this.course, ...units};
    this.courses = this.courses.map((item) => (item.id === saved.id ? {...item, ...units} : item));
  }

  unitDefinitionChanged(saved: UnitDefinitionDto): void {
    this.unitDefinitions = this.unitDefinitions.map((item) =>
      item.id === saved.id ? saved : item,
    );
  }

  selectUnitDefinition(id: number): void {
    const selected = this.unitDefinitions.find((definition) => definition.id === id);
    if (selected) {
      this.unitDefinition = {...selected};
      this.unitLevels = Object.fromEntries(
        selected.required_skills.map((level) => [level.skill_id, level.id]),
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
    this.saving = true;
    this.error = '';
    const levelIds = Object.values(this.unitLevels).filter((id): id is number => id !== null);
    this.competencies.saveUnitDefinition(this.unitDefinition, levelIds).subscribe({
      next: (saved) => {
        const created = !this.unitDefinition.id;
        this.unitDefinition = saved;
        if (created) {
          this.router.navigate(this.selectionRoute('unit-definitions', saved.id), {
            replaceUrl: true,
          });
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
    if (this.selectedUnitsForLink.some((unit) => !!unit.unit_definition_id)) {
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

  unlinkUnit(unit: UnitSummary): void {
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

  private selectedIdFor(tab: CompetencyAdminTabKey): number | undefined {
    if (tab === 'courses' && this.courseOpen) {
      return this.course.id;
    }
    if (tab === 'unit-definitions' && this.unitDefinitionOpen) {
      return this.unitDefinition.id;
    }
    return undefined;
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

  private blankCourse(): CourseDto {
    return {
      code: '',
      name: '',
      description: '',
      version: '',
      kind: 'degree',
      framework_ids: [],
      unit_groups: [],
      units: [],
      required_skills: [],
    };
  }

  private blankUnitDefinition(): UnitDefinitionDto {
    return {code: '', name: '', description: '', version: '', required_skills: []};
  }
}
