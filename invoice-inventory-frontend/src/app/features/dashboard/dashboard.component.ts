import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Dashboard } from '../../core/models/api.models';
import { DashboardService } from '../../core/services/dashboard.service';
import { ChartComponent } from '../../shared/components/chart.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, ChartComponent, StatusBadgeComponent],
  template: `
    <h4 class="mb-3">Dashboard</h4>

    @if (data) {
      <div class="row g-3 mb-3">
        @for (c of cards; track c.label) {
          <div class="col-6 col-md-4 col-xl-3">
            <div class="card stat-card h-100">
              <div class="card-body d-flex justify-content-between align-items-center">
                <div>
                  <div class="text-muted small">{{ c.label }}</div>
                  <div class="stat-value">
                    @if (c.money) { {{ c.value | currency: 'INR' : 'symbol' : '1.0-0' }} } @else { {{ c.value }} }
                  </div>
                </div>
                <i [class]="'bi stat-icon ' + c.icon"></i>
              </div>
            </div>
          </div>
        }
      </div>

      <div class="row g-3 mb-3">
        <div class="col-lg-8">
          <div class="card h-100"><div class="card-body">
            <h6 class="card-title">Monthly sales (last 12 months)</h6>
            <app-chart type="bar" [labels]="salesLabels" [datasets]="salesDatasets" [options]="salesOptions" />
          </div></div>
        </div>
        <div class="col-lg-4">
          <div class="card h-100"><div class="card-body">
            <h6 class="card-title">Inventory summary</h6>
            <app-chart type="doughnut" [labels]="stockLabels" [datasets]="stockDatasets" />
            <ul class="list-unstyled small mt-3 mb-0">
              <li class="d-flex justify-content-between"><span>Total units in stock</span><strong>{{ data.inventorySummary.totalUnits }}</strong></li>
              <li class="d-flex justify-content-between"><span>Stock value (cost)</span><strong>{{ data.inventorySummary.inventoryValue | currency: 'INR' }}</strong></li>
              <li class="d-flex justify-content-between"><span>Stock value (retail)</span><strong>{{ data.inventorySummary.retailValue | currency: 'INR' }}</strong></li>
            </ul>
          </div></div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-6">
          <div class="card h-100"><div class="card-body">
            <div class="d-flex justify-content-between"><h6 class="card-title">Low-stock products</h6>
              <a routerLink="/inventory" class="small">View all</a></div>
            @if (data.lowStockProducts.length === 0) {
              <p class="text-muted mb-0">All products are sufficiently stocked.</p>
            } @else {
              <table class="table table-sm mb-0">
                <thead><tr><th>Product</th><th class="text-end">Stock</th><th class="text-end">Minimum</th></tr></thead>
                <tbody>
                  @for (p of data.lowStockProducts; track p.id) {
                    <tr>
                      <td>{{ p.name }} <small class="text-muted">({{ p.sku }})</small></td>
                      <td class="text-end"><span [class]="'badge ' + (p.quantity === 0 ? 'text-bg-danger' : 'text-bg-warning')">{{ p.quantity }}</span></td>
                      <td class="text-end">{{ p.minimumStock }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            }
          </div></div>
        </div>
        <div class="col-lg-6">
          <div class="card h-100"><div class="card-body">
            <div class="d-flex justify-content-between"><h6 class="card-title">Recent invoices</h6>
              <a routerLink="/invoices" class="small">View all</a></div>
            @if (data.recentInvoices.length === 0) {
              <p class="text-muted mb-0">No invoices yet.</p>
            } @else {
              <table class="table table-sm mb-0">
                <thead><tr><th>Invoice</th><th>Customer</th><th class="text-end">Total</th><th>Status</th></tr></thead>
                <tbody>
                  @for (i of data.recentInvoices; track i.id) {
                    <tr>
                      <td><a [routerLink]="['/invoices', i.id]">{{ i.invoiceNumber }}</a></td>
                      <td>{{ i.customerName }}</td>
                      <td class="text-end">{{ i.grandTotal | currency: 'INR' }}</td>
                      <td><app-status-badge [status]="i.invoiceStatus" /></td>
                    </tr>
                  }
                </tbody>
              </table>
            }
          </div></div>
        </div>
      </div>
    } @else {
      <div class="text-center text-muted py-5"><div class="spinner-border"></div></div>
    }
  `,
})
export class DashboardComponent implements OnInit {
  private api = inject(DashboardService);

  data?: Dashboard;
  cards: { label: string; value: number; icon: string; money?: boolean }[] = [];

  salesLabels: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  salesDatasets: any[] = [];
  salesOptions = { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } };

  stockLabels = ['Healthy', 'Low stock', 'Out of stock'];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stockDatasets: any[] = [];

  ngOnInit(): void {
    this.api.get().subscribe((d) => {
      this.data = d;
      this.cards = [
        { label: 'Products', value: d.totalProducts, icon: 'bi-box-seam' },
        { label: 'Customers', value: d.totalCustomers, icon: 'bi-people' },
        { label: 'Suppliers', value: d.totalSuppliers, icon: 'bi-truck' },
        { label: 'Low-stock items', value: d.lowStockCount, icon: 'bi-exclamation-triangle' },
        { label: 'Total sales', value: d.totalSales, icon: 'bi-graph-up-arrow', money: true },
        { label: 'Total purchases', value: d.totalPurchases, icon: 'bi-cart-check', money: true },
        { label: 'Outstanding', value: d.outstandingAmount, icon: 'bi-hourglass-split', money: true },
      ];
      this.salesLabels = d.monthlySales.map((r) => r.period);
      this.salesDatasets = [{ label: 'Sales (INR)', data: d.monthlySales.map((r) => r.totalSales), backgroundColor: '#2563eb' }];
      const s = d.inventorySummary;
      this.stockDatasets = [{
        data: [s.totalProducts - s.lowStockCount, s.lowStockCount - s.outOfStockCount, s.outOfStockCount],
        backgroundColor: ['#16a34a', '#f59e0b', '#dc2626'],
      }];
    });
  }
}
