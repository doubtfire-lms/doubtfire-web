import {SankeyComponent} from '@glitchtip/ng-charts';
import {sankey, sankeyLeft, sankeyLinkHorizontal} from 'd3-sankey';
import {AfterContentChecked, Directive, Input} from '@angular/core';

/** ng-charts lets D3 reorder nodes to reduce crossings and doesn't expose nodeSort. */
@Directive({
  selector: 'ng-charts-sankey[fSankeyGradeOrder]',
  standalone: false,
})
export class SankeyGradeOrderDirective implements AfterContentChecked {
  @Input() fSankeyGradeOrder: string[] = [];
  @Input() orderByGrade = true;

  private lastRects?: SankeyComponent['nodeRects'];

  constructor(private readonly chart: SankeyComponent) {}

  ngAfterContentChecked(): void {
    // A data change or resize replaces the rectangles. Apply the order once, before
    // the chart renders its SVG, and leave hover and tooltip updates alone.
    const {nodeRects, linkPaths, dims} = this.chart;
    if (!nodeRects?.length || nodeRects === this.lastRects) {
      return;
    }
    this.lastRects = nodeRects;

    const rank = new Map(
      nodeRects.map(({node, label}) => [node, this.fSankeyGradeOrder.indexOf(label)]),
    );
    // Keep unchanged grades lighter in both layouts.
    for (const link of linkPaths) {
      if (rank.get(link.source) === rank.get(link.target)) {
        link.gradientFill = link.startColor;
      }
    }
    if (!this.orderByGrade) {
      return;
    }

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
    const {links} = layout({
      nodes: nodeRects.map(({node}) => node),
      links: linkPaths.map(({source, target, data}) => ({source, target, value: data.value})),
    });
    for (const rect of nodeRects) {
      rect.y = rect.node.y0;
      rect.transform = `translate(${rect.x},${rect.y})`;
    }
    const path = sankeyLinkHorizontal();
    linkPaths.forEach((link, index) => {
      link.path = path(links[index]);
    });
  }
}
