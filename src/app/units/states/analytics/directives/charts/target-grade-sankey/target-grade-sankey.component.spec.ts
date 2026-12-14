import {describe, expect, it} from 'vitest';
import {Unit} from 'src/app/api/models/unit';
import {TargetGradeSankeyComponent} from './target-grade-sankey.component';

function chart(): TargetGradeSankeyComponent {
  const component = new TargetGradeSankeyComponent();
  component.unit = {
    weekNumber: () => 1,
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
