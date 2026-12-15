import {SankeyComponent} from '@glitchtip/ng-charts';
import {area, curveBumpX} from 'd3';
import {sankey, sankeyLeft} from 'd3-sankey';
import {AfterContentChecked, AfterViewChecked, Directive, ElementRef, Input} from '@angular/core';

// A thick stroke folds over itself on short, steep links. Draw the two edges
// separately so the vertical thickness stays proportional to the student count.
const ribbon = area<{x: number; y: number; width: number}>()
  .x((point) => point.x)
  .y0((point) => point.y - point.width / 2)
  .y1((point) => point.y + point.width / 2)
  .curve(curveBumpX);

export function weekSpacing(labels: string[]): number {
  const context =
    typeof OffscreenCanvas === 'undefined' ? null : new OffscreenCanvas(1, 1).getContext('2d');
  if (context) {
    context.font = '12px sans-serif';
  }
  const widest = Math.max(
    ...labels.map((label) => context?.measureText(label).width ?? label.length * 12),
  );
  // The first two labels face each other. Leave 15px for the node, 20px
  // for padding and clearance, and at least 68px between week headings.
  return Math.max(68, Math.ceil(15 + 20 + 2 * widest));
}

/** ng-charts lets D3 reorder nodes to reduce crossings and doesn't expose nodeSort. */
@Directive({
  selector: 'ng-charts-sankey[fSankeyGradeOrder]',
  standalone: false,
})
export class SankeyGradeOrderDirective implements AfterContentChecked, AfterViewChecked {
  @Input() fSankeyGradeOrder: ReadonlyMap<string, string> = new Map();
  @Input() orderByGrade = true;

  private lastRects?: SankeyComponent['nodeRects'];
  private fillPending = false;

  constructor(
    private readonly chart: SankeyComponent,
    private readonly host: ElementRef<HTMLElement>,
  ) {}

  ngAfterContentChecked(): void {
    // A data change or resize replaces the rectangles. Apply the order once, before
    // the chart renders its SVG, and leave hover and tooltip updates alone.
    const {nodeRects, linkPaths} = this.chart;
    if (!nodeRects?.length || nodeRects === this.lastRects) {
      return;
    }
    this.lastRects = nodeRects;

    const labels = [...this.fSankeyGradeOrder.keys()];
    const rank = new Map(nodeRects.map(({node, label}) => [node, labels.indexOf(label)]));
    if (this.orderByGrade) {
      this.applyGradeOrder(rank);
    }

    const spacing = Math.min(...linkPaths.map(({source, target}) => target.x0 - source.x0));
    const compact = spacing < weekSpacing(labels);
    for (const rect of nodeRects) {
      if (compact) {
        rect.label = this.fSankeyGradeOrder.get(rect.label) ?? rect.label;
      }
      for (const flow of rect.node.sourceLinks) {
        const link = linkPaths[flow.index];
        link.path = ribbon([
          {x: flow.source.x1, y: flow.y0, width: flow.width},
          {x: flow.target.x0, y: flow.y1, width: flow.width},
        ]);
        link.strokeWidth = 0;
        if (rank.get(flow.source) === rank.get(flow.target)) {
          link.gradientFill = link.startColor;
        }
      }
    }
    this.fillPending = true;
  }

  ngAfterViewChecked(): void {
    if (!this.fillPending) {
      return;
    }
    this.fillPending = false;
    // ng-charts binds the gradient to stroke and hardcodes fill="none".
    for (const path of this.host.nativeElement.querySelectorAll('.sankey .link path')) {
      path.setAttribute('fill', path.getAttribute('stroke'));
    }
  }

  private applyGradeOrder(rank: Map<object, number>): void {
    const {nodeRects, linkPaths, dims} = this.chart;
    const layout = sankey()
      .nodeAlign(sankeyLeft)
      .nodeSort((a, b) => rank.get(a) - rank.get(b))
      .nodeWidth(nodeRects[0].width)
      .nodePadding(10)
      .extent([
        [1, 5],
        [dims.width - 1, dims.height - 5],
      ]);

    // Reuse the chart's nodes so its labels, gradients and hover targets stay attached.
    layout({
      nodes: nodeRects.map(({node}) => node),
      links: linkPaths.map(({source, target, data}) => ({source, target, value: data.value})),
    });
    for (const rect of nodeRects) {
      rect.y = rect.node.y0;
      rect.transform = `translate(${rect.x},${rect.y})`;
    }
  }
}
