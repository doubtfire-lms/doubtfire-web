import {SankeyData} from '@glitchtip/ng-charts';
import {interpolateHsl, piecewise} from 'd3';
import {Component, Input, OnChanges} from '@angular/core';
import {TaskCompletionSnapshot} from 'src/app/api/models/doubtfire-model';
import {Unit} from 'src/app/api/models/unit';
import {shouldIncludeSnapshot} from '../chart-data-helpers';
import {weekSpacing} from './sankey-grade-order.directive';

const gradeColor = piecewise(interpolateHsl, ['#0079D8', '#0D9488', '#D97706', '#DC2626']);
type SankeyLayout = 'grade' | 'auto';

@Component({
  selector: 'f-target-grade-sankey',
  templateUrl: './target-grade-sankey.component.html',
  styleUrl: './target-grade-sankey.component.scss',
  standalone: false,
})
export class TargetGradeSankeyComponent implements OnChanges {
  @Input() unit: Unit;
  @Input() snapshots: TaskCompletionSnapshot[] = [];
  @Input() campusFilter: string = 'all';

  data: SankeyData = [];
  weeks: string[] = [];
  readonly gradeOrder: Map<string, string> = new Map();
  minChartWidth = 0;
  layout: SankeyLayout = 'grade';
  hasChartData = false;
  private readonly sourceTotals: Map<string, number> = new Map();
  private readonly gradeColors: Map<string, string> = new Map();

  ngOnChanges(): void {
    if (!this.unit) {
      return;
    }

    // Use the full grade scale so filtering a campus never changes a grade's colour.
    const grades = [...this.unit.gradeValues].sort((a, b) => a - b);
    this.gradeOrder.clear();
    this.gradeColors.clear();
    grades.forEach((grade, index) => {
      const label = this.unit.gradeLabel(grade);
      this.gradeOrder.set(label, this.unit.gradeAbbreviation(grade) || label);
      const position = index / Math.max(grades.length - 1, 1);
      this.gradeColors.set(label, gradeColor(position));
    });

    const snapshots = this.snapshots
      .filter((snapshot) => !snapshot.placeholder && shouldIncludeSnapshot(this.unit, snapshot))
      .sort((left, right) => Number(left.snapshot_timestamp) - Number(right.snapshot_timestamp));
    this.data = this.buildSankeyData(snapshots);
    this.hasChartData = this.data.length > 0;
    this.minChartWidth = this.weeks.length * weekSpacing([...this.gradeOrder.values()]);
  }

  setLayout(layout: SankeyLayout): void {
    this.layout = layout;
    // A new results reference makes ng-charts rebuild the nodes for the selected layout.
    this.data = [...this.data];
  }

  private buildSankeyData(snapshots: TaskCompletionSnapshot[]): SankeyData {
    const timestamps = new Set(snapshots.map((snapshot) => snapshot.snapshot_timestamp));
    const weeks: Set<string> = new Set();
    const links: SankeyData = [];
    this.sourceTotals.clear();

    for (const snapshot of snapshots) {
      const transitions = snapshot.target_grade_transitions;
      if (!transitions || !timestamps.has(transitions.from_timestamp)) {
        continue;
      }

      const sourceWeek = `Week ${transitions.from_week}`;
      const targetWeek = `Week ${transitions.to_week}`;
      const counts =
        this.campusFilter === 'all'
          ? transitions.all
          : (transitions.campuses[this.campusFilter] ?? {});

      for (const [sourceGrade, targets] of Object.entries(counts)) {
        const total = Object.values(targets).reduce((sum, count) => sum + count, 0);
        if (total === 0) {
          continue;
        }
        weeks.add(sourceWeek);
        weeks.add(targetWeek);
        this.sourceTotals.set(`${sourceWeek}|${this.gradeLabel(sourceGrade)}`, total);
        for (const [targetGrade, count] of Object.entries(targets)) {
          this.addLink(links, sourceWeek, sourceGrade, targetWeek, targetGrade, count);
        }
      }
    }

    this.weeks = [...weeks];
    return links;
  }

  private addLink(
    links: SankeyData,
    sourceWeek: string,
    sourceGrade: string,
    targetWeek: string,
    targetGrade: string,
    value: number,
  ): void {
    if (value > 0) {
      links.push({
        source: `${sourceWeek}|${this.gradeLabel(sourceGrade)}`,
        target: `${targetWeek}|${this.gradeLabel(targetGrade)}`,
        value,
      });
    }
  }

  formatNodeLabel = (nodeName: string): string => {
    const separatorIndex = nodeName.indexOf('|');
    return separatorIndex === -1 ? nodeName : nodeName.slice(separatorIndex + 1);
  };

  nodeColor = (nodeName: string): string =>
    this.gradeColors.get(this.formatNodeLabel(nodeName)) ?? '#64748B';

  formatTooltip = (model: {name?: string; source?: string; target?: string}): string => {
    if (model.source && model.target) {
      const sourceWeek = model.source.split('|')[0];
      const targetWeek = model.target.split('|')[0];
      return (
        `${this.formatNodeLabel(model.source)} (${sourceWeek}) → ` +
        `${this.formatNodeLabel(model.target)} (${targetWeek})`
      );
    }

    if (model.name) {
      const week = model.name.split('|')[0];
      return `${this.formatNodeLabel(model.name)} (${week})`;
    }

    return '';
  };

  formatTooltipPercentage = (model: {source?: string; value?: number}): string => {
    if (!model.source || model.value === undefined) {
      return '';
    }

    const sourceTotal = this.sourceTotals.get(model.source) ?? 0;
    const percentage = sourceTotal === 0 ? 0 : (model.value / sourceTotal) * 100;
    return `${percentage.toFixed(1)}%`;
  };

  gradeLabel(grade: string): string {
    return this.unit.gradeLabel(Number(grade));
  }
}
