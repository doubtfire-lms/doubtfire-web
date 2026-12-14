import {SankeyComponent} from '@glitchtip/ng-charts';
import {describe, expect, it} from 'vitest';
import {TestBed} from '@angular/core/testing';
import {MatCardModule} from '@angular/material/card';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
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
  it('keeps each week in numeric grade order even when every student switches grades', async () => {
    await TestBed.configureTestingModule({
      imports: [MatCardModule, MatProgressSpinnerModule, SankeyComponent],
      declarations: [TargetGradeSankeyComponent, SankeyGradeOrderDirective],
    }).compileComponents();
    const fixture = TestBed.createComponent(TargetGradeSankeyComponent);
    const {snapshots} = chart();
    snapshots[1].target_grade_transitions.all = {0: {10: 5}, 4: {0: 5}, 10: {4: 5}};
    fixture.componentRef.setInput('unit', {
      weekNumber: () => 1,
      gradeValues: [10, 0, 4],
      gradeLabel: (grade: number) => ({0: 'Pass', 4: 'Credit', 10: 'High Distinction'})[grade],
    });
    fixture.componentRef.setInput('snapshots', snapshots);
    fixture.detectChanges();

    const sankey: SankeyComponent = fixture.debugElement.query(
      By.directive(SankeyComponent),
    ).componentInstance;
    for (const week of ['Week 1', 'Week 2']) {
      const column = sankey.nodeRects
        .filter((rect) => rect.originalLabel.startsWith(`${week}|`))
        .sort((a, b) => a.y - b.y);
      expect(column.map((rect) => rect.label)).toEqual(['Pass', 'Credit', 'High Distinction']);
    }
  });

  it('colours the full grade scale by value across weeks and campus filters', () => {
    const component = chart();
    component.unit = {
      weekNumber: () => 1,
      gradeValues: [10, 1, 0, 4, 7],
      gradeLabel: (grade: number) => ({0: 'P', 1: 'C', 4: 'Merit', 7: 'D', 10: 'HD'})[grade],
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
