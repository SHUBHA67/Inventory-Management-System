import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { Chart, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

/**
 * Thin wrapper around Chart.js.
 * IMPORTANT: pass `labels` / `datasets` from component fields (not inline literals in the template),
 * otherwise Angular sees "new" arrays on every change detection and redraws the chart constantly.
 */
@Component({
  selector: 'app-chart',
  standalone: true,
  template: `<div class="chart-box"><canvas #canvas></canvas></div>`,
})
export class ChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() type: ChartType = 'bar';
  @Input() labels: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  @Input() datasets: any[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  @Input() options: any = {};

  @ViewChild('canvas') canvas?: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;

  ngAfterViewInit(): void { this.render(); }

  ngOnChanges(): void {
    if (this.canvas) this.render();
  }

  ngOnDestroy(): void { this.chart?.destroy(); }

  private render(): void {
    if (!this.canvas) return;
    this.chart?.destroy();
    this.chart = new Chart(this.canvas.nativeElement, {
      type: this.type,
      data: { labels: this.labels, datasets: this.datasets },
      options: { responsive: true, maintainAspectRatio: false, ...this.options },
    });
  }
}
