import {SankeyComponent} from '@glitchtip/ng-charts';
import {describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MatButtonToggleModule} from '@angular/material/button-toggle';
import {MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatTooltipModule} from '@angular/material/tooltip';
import {By} from '@angular/platform-browser';
import {Unit} from 'src/app/api/models/unit';
import {SankeyGradeOrderDirective} from './sankey-grade-order.directive';
import {TargetGradeSankeyComponent} from './target-grade-sankey.component';

function chart(): TargetGradeSankeyComponent {
  const component = new TargetGradeSankeyComponent();
  component.unit = {
    weekNumber: () => 1,
    gradeValues: [0, 1],
    gradeLabel: (grade: number) => ['P', 'C'][grade],
    gradeAbbreviation: (grade: number) => ['P', 'C'][grade],
  } as unknown as Unit;
  component.snapshots = [
    {
      snapshot_date: '2026-03-02',
      snapshot_timestamp: '1',
      stats: {},
      target_grade_student_counts: {0: 10, 1: 5},
    },
    {
      snapshot_date: '2026-03-09',
      snapshot_timestamp: '2',
      stats: {},
      target_grade_student_counts: {0: 10, 1: 5},
      target_grade_transitions: {
        from_timestamp: '1',
        from_week: 1,
        to_week: 2,
        all: {0: {0: 5, 1: 5}, 1: {0: 5}},
        campuses: {West: {0: {1: 2}}},
      },
    },
  ];
  return component;
}

describe('TargetGradeSankeyComponent', () => {
  async function createFixture() {
    await TestBed.configureTestingModule({
      imports: [
        MatButtonToggleModule,
        MatCardModule,
        MatProgressSpinnerModule,
        MatTooltipModule,
        SankeyComponent,
      ],
      declarations: [TargetGradeSankeyComponent, SankeyGradeOrderDirective],
    }).compileComponents();
    return TestBed.createComponent(TargetGradeSankeyComponent);
  }

  it('switches between fixed and automatic layouts without changing the flows', async () => {
    const fixture = await createFixture();
    const {snapshots} = chart();
    snapshots[1].target_grade_transitions.all = {0: {10: 5}, 4: {0: 5}, 10: {4: 5}};
    fixture.componentRef.setInput('unit', {
      weekNumber: () => 1,
      gradeValues: [10, 0, 4],
      gradeLabel: (grade: number) => ({0: 'Pass', 4: 'Credit', 10: 'High Distinction'})[grade],
      gradeAbbreviation: (grade: number) => ({0: 'P', 4: 'C', 10: 'HD'})[grade],
    });
    fixture.componentRef.setInput('snapshots', snapshots);
    fixture.detectChanges();

    const sankey: SankeyComponent = fixture.debugElement.query(
      By.directive(SankeyComponent),
    ).componentInstance;
    const labels = (week: string) =>
      sankey.nodeRects
        .filter((rect) => rect.originalLabel.startsWith(`${week}|`))
        .sort((a, b) => a.y - b.y)
        .map((rect) => rect.label);
    const gradeOrder = ['Pass', 'Credit', 'High Distinction'];
    const flows = sankey.linkPaths.map((link) => link.data);
    expect(labels('Week 1')).toEqual(gradeOrder);
    expect(labels('Week 2')).toEqual(gradeOrder);

    const [ordered, automatic] = fixture.debugElement.queryAll(By.css('mat-button-toggle button'));
    automatic.nativeElement.click();
    fixture.detectChanges();
    expect(labels('Week 1')).not.toEqual(labels('Week 2'));
    expect(sankey.linkPaths.map((link) => link.data)).toEqual(flows);

    ordered.nativeElement.click();
    fixture.detectChanges();
    expect(labels('Week 1')).toEqual(gradeOrder);
    expect(labels('Week 2')).toEqual(gradeOrder);
  });

  it.each(['grade', 'auto'] as const)(
    'keeps a grade with no incoming students in its own week in the %s layout',
    async (layout) => {
      const fixture = await createFixture();
      const {unit, snapshots} = chart();
      snapshots[1].target_grade_transitions.all = {0: {0: 8}};
      snapshots[1].target_grade_transitions.campuses = {West: {0: {0: 3}}};
      snapshots.push({
        snapshot_date: '2026-03-16',
        snapshot_timestamp: '3',
        stats: {},
        target_grade_transitions: {
          from_timestamp: '2',
          from_week: 2,
          to_week: 3,
          all: {0: {0: 8}, 1: {0: 1, 1: 1}},
          campuses: {West: {1: {1: 1}}},
        },
      });
      fixture.componentRef.setInput('unit', unit);
      fixture.componentRef.setInput('snapshots', snapshots);
      fixture.componentInstance.setLayout(layout);
      fixture.detectChanges();

      const sankey: SankeyComponent = fixture.debugElement.query(
        By.directive(SankeyComponent),
      ).componentInstance;
      const rect = (name: string) => sankey.nodeRects.find((r) => r.originalLabel === name);
      const checkColumns = () => {
        const credit = rect('Week 2|C');
        expect(credit.x).toBeGreaterThan(rect('Week 1|P').x);
        expect(credit.x).toBe(rect('Week 2|P').x);
        expect(credit.x).toBeLessThan(rect('Week 3|C').x);
        expect(credit.labelAnchor).toBe('end');
        expect(credit.transform).toBe(`translate(${credit.x},${credit.y})`);
        for (const link of sankey.linkPaths) {
          expect(link.source.x0).toBe(rect(link.data.source).x);
          expect(link.target.x0).toBe(rect(link.data.target).x);
        }
      };
      checkColumns();
      expect(sankey.linkPaths).toHaveLength(4);

      // Filtering leaves two disconnected comparisons. Both still share the middle column.
      fixture.componentRef.setInput('campusFilter', 'West');
      fixture.detectChanges();
      checkColumns();
      expect(sankey.linkPaths.map((link) => link.data)).toEqual([
        {source: 'Week 1|P', target: 'Week 2|P', value: 3},
        {source: 'Week 2|C', target: 'Week 3|C', value: 1},
      ]);
    },
  );

  it('uses filled ribbons and compact grade names for a full semester in both layouts', async () => {
    const fixture = await createFixture();
    const {snapshots} = chart();
    fixture.componentRef.setInput('unit', {
      weekNumber: () => 1,
      gradeValues: [0, 4],
      gradeLabel: (grade: number) => (grade === 0 ? 'Pass' : 'High Distinction'),
      gradeAbbreviation: (grade: number) => (grade === 0 ? 'P' : 'HD'),
    });
    fixture.componentRef.setInput('snapshots', [
      snapshots[0],
      ...Array.from({length: 15}, (_, index) => ({
        ...snapshots[1],
        snapshot_timestamp: String(index + 2),
        target_grade_transitions: {
          from_timestamp: String(index + 1),
          from_week: index,
          to_week: index + 1,
          all: {0: {0: 1, 4: 200}, 4: {0: 200}},
          campuses: {},
        },
      })),
    ]);
    fixture.detectChanges();

    for (const layout of ['grade', 'auto'] as const) {
      fixture.componentInstance.setLayout(layout);
      fixture.detectChanges();
      const root: HTMLElement = fixture.nativeElement;
      const labels = Array.from(root.querySelectorAll('.sankey .label'), (label) =>
        label.textContent.trim(),
      );
      expect(new Set(labels)).toEqual(new Set(['P', 'HD']));
      expect(fixture.componentInstance.formatTooltip({name: 'Week 15|High Distinction'})).toBe(
        'High Distinction (Week 15)',
      );
      const paths = root.querySelectorAll('.sankey .link path');
      expect(paths).toHaveLength(45);
      for (const path of paths) {
        expect(path.getAttribute('d')).toMatch(/Z$/);
        expect(path.getAttribute('stroke-width')).toBe('0');
        expect(path.getAttribute('fill')).toBe(path.getAttribute('stroke'));
      }
    }
  });

  it('colours the full grade scale by value across weeks and campus filters', () => {
    const component = chart();
    component.unit = {
      weekNumber: () => 1,
      gradeValues: [10, 1, 0, 4, 7],
      gradeLabel: (grade: number) => ({0: 'P', 1: 'C', 4: 'Merit', 7: 'D', 10: 'HD'})[grade],
      gradeAbbreviation: (grade: number) => ({0: 'P', 1: 'C', 4: 'M', 7: 'D', 10: 'HD'})[grade],
    } as unknown as Unit;
    component.ngOnChanges();

    const colors = ['P', 'C', 'Merit', 'D', 'HD'].map((label) =>
      component.nodeColor(`Week 1|${label}`),
    );
    expect(new Set(colors).size).toBe(5);
    expect(colors[0]).toBe('rgb(0, 121, 216)');
    expect(colors[4]).toBe('rgb(220, 38, 38)');

    component.campusFilter = 'West';
    component.ngOnChanges();
    expect(component.nodeColor('Week 2|C')).toBe(colors[1]);
  });

  it('shows both directions of a swap even when the grade totals are identical', () => {
    const component = chart();
    component.ngOnChanges();

    expect(component.weeks).toEqual(['Week 1', 'Week 2']);
    expect(component.data).toEqual([
      {source: 'Week 1|P', target: 'Week 2|P', value: 5},
      {source: 'Week 1|P', target: 'Week 2|C', value: 5},
      {source: 'Week 1|C', target: 'Week 2|P', value: 5},
    ]);
    expect(component.formatTooltipPercentage(component.data[1])).toBe('50.0%');

    component.campusFilter = 'West';
    component.ngOnChanges();
    expect(component.data).toEqual([{source: 'Week 1|P', target: 'Week 2|C', value: 2}]);
    expect(component.formatTooltipPercentage(component.data[0])).toBe('100.0%');
  });

  it('does not estimate links from grade totals when the comparison is missing', () => {
    const component = chart();
    delete component.snapshots[1].target_grade_transitions;
    component.ngOnChanges();
    expect(component.hasChartData).toBe(false);
  });
});
