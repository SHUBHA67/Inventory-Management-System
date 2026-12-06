import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  OutstandingRow, Product, ProductSalesRow, PurchaseRow, ReportPeriod, SalesRow, ValuationReport,
} from '../../core/models/api.models';
import { ReportService } from '../../core/services/report.service';
import { ChartComponent } from '../../shared/components/chart.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

type Tab = 'sales' | 'products' | 'purchases' | 'low' | 'valuation' | 'outstanding';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ChartComponent, StatusBadgeComponent],
  template: `
    <h4 class="mb-3">Reports</h4>
    <ul class="nav nav-tabs mb-3 flex-nowrap overflow-auto">
      @for (t of tabs; track t.key) {
        <li class="nav-item"><button class="nav-link text-nowrap" [class.active]="tab === t.key" (click)="open(t.key)">{{ t.label }}</button></li>
      }
    </ul>

    <!-- date filter for the reports that need it -->
    @if (tab === 'sales' || tab === 'products' || tab === 'purchases') {
      <div class="card mb-3"><div class="card-body row g-2 align-items-end">
        @if (tab === 'sales') {
          <div class="col-md-3">
            <label class="form-label small mb-1">Period</label>
            <select class="form-select" [(ngModel)]="period">
              <option value="DAILY">Daily</option><option value="MONTHLY">Monthly</option><option value="YEARLY">Yearly</option>
            </select>
          </div>
        }
        <div class="col-md-3"><label class="form-label small mb-1">From</label><input type="date" class="form-control" [(ngModel)]="from"></div>
        <div class="col-md-3"><label class="form-label small mb-1">To</label><input type="date" class="form-control" [(ngModel)]="to"></div>
        <div class="col-md-3"><button class="btn btn-primary" (click)="reload()"><i class="bi bi-arrow-repeat me-1"></i>Apply</button>
          <span class="text-muted small ms-2">Blank dates = sensible defaults</span></div>
      </div></div>
    }

    @switch (tab) {
      @case ('sales') {
        <div class="card mb-3"><div class="card-body">
          <h6 class="card-title">Sales ({{ period.toLowerCase() }})</h6>
          <app-chart type="bar" [labels]="salesLabels" [datasets]="salesDatasets" [options]="moneyOptions" />
        </div></div>
        <div class="card"><div class="card-body"><div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead><tr><th>Period</th><th class="text-end">Invoices</th><th class="text-end">Subtotal</th><th class="text-end">Discount</th><th class="text-end">GST</th><th class="text-end">Total sales</th></tr></thead>
            <tbody>
              @for (r of sales; track r.period) {
                <tr><td>{{ r.period }}</td><td class="text-end">{{ r.invoiceCount }}</td><td class="text-end">{{ r.subtotal | currency: 'INR' }}</td>
                  <td class="text-end">{{ r.discount | currency: 'INR' }}</td><td class="text-end">{{ r.taxAmount | currency: 'INR' }}</td>
                  <td class="text-end fw-semibold">{{ r.totalSales | currency: 'INR' }}</td></tr>
              }
            </tbody>
            <tfoot><tr class="fw-bold"><td>Total</td><td class="text-end">{{ salesInvoiceTotal }}</td><td></td><td></td><td></td><td class="text-end">{{ salesGrandTotal | currency: 'INR' }}</td></tr></tfoot>
          </table>
        </div></div></div>
      }
      @case ('products') {
        <div class="card mb-3"><div class="card-body">
          <h6 class="card-title">Top products by sales</h6>
          <app-chart type="bar" [labels]="productLabels" [datasets]="productDatasets" [options]="horizontalOptions" />
        </div></div>
        <div class="card"><div class="card-body"><div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead><tr><th>Product</th><th class="text-end">Qty sold</th><th class="text-end">Sales</th></tr></thead>
            <tbody>
              @for (r of productSales; track r.productId) {
                <tr><td>{{ r.productName }}</td><td class="text-end">{{ r.quantitySold }}</td><td class="text-end">{{ r.totalSales | currency: 'INR' }}</td></tr>
              } @empty { <tr><td colspan="3" class="text-center text-muted py-3">No sales in this period.</td></tr> }
            </tbody>
          </table>
        </div></div></div>
      }
      @case ('purchases') {
        <div class="card"><div class="card-body"><div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead><tr><th>Purchase #</th><th>Supplier</th><th>Date</th><th class="text-end">Subtotal</th><th class="text-end">GST</th><th class="text-end">Total</th></tr></thead>
            <tbody>
              @for (r of purchases; track r.purchaseNumber) {
                <tr><td>{{ r.purchaseNumber }}</td><td>{{ r.supplierName }}</td><td>{{ r.purchaseDate | date: 'dd MMM yyyy' }}</td>
                  <td class="text-end">{{ r.subtotal | currency: 'INR' }}</td><td class="text-end">{{ r.taxAmount | currency: 'INR' }}</td>
                  <td class="text-end">{{ r.totalAmount | currency: 'INR' }}</td></tr>
              } @empty { <tr><td colspan="6" class="text-center text-muted py-3">No received purchases in this period.</td></tr> }
            </tbody>
            <tfoot><tr class="fw-bold"><td colspan="5">Total</td><td class="text-end">{{ purchaseTotal | currency: 'INR' }}</td></tr></tfoot>
          </table>
        </div></div></div>
      }
      @case ('low') {
        <div class="card"><div class="card-body"><div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th class="text-end">Stock</th><th class="text-end">Minimum</th></tr></thead>
            <tbody>
              @for (p of lowStock; track p.id) {
                <tr><td><code>{{ p.sku }}</code></td><td>{{ p.name }}</td><td>{{ p.categoryName }}</td>
                  <td class="text-end"><span [class]="'badge ' + (p.quantity === 0 ? 'text-bg-danger' : 'text-bg-warning')">{{ p.quantity }}</span></td>
                  <td class="text-end">{{ p.minimumStock }}</td></tr>
              } @empty { <tr><td colspan="5" class="text-center text-muted py-3">No low-stock products.</td></tr> }
            </tbody>
          </table>
        </div></div></div>
      }
      @case ('valuation') {
        @if (valuation) {
          <div class="row g-3 mb-3">
            <div class="col-md-6"><div class="card stat-card"><div class="card-body"><div class="text-muted small">Total stock value (cost)</div><div class="stat-value">{{ valuation.totalStockValue | currency: 'INR' }}</div></div></div></div>
            <div class="col-md-6"><div class="card stat-card"><div class="card-body"><div class="text-muted small">Total stock value (retail)</div><div class="stat-value">{{ valuation.totalRetailValue | currency: 'INR' }}</div></div></div></div>
          </div>
          <div class="card"><div class="card-body"><div class="table-responsive">
            <table class="table table-sm mb-0">
              <thead><tr><th>SKU</th><th>Product</th><th class="text-end">Qty</th><th class="text-end">Cost price</th><th class="text-end">Selling price</th><th class="text-end">Value (cost)</th><th class="text-end">Value (retail)</th></tr></thead>
              <tbody>
                @for (r of valuation.rows; track r.productId) {
                  <tr><td><code>{{ r.sku }}</code></td><td>{{ r.name }}</td><td class="text-end">{{ r.quantity }}</td>
                    <td class="text-end">{{ r.purchasePrice | currency: 'INR' }}</td><td class="text-end">{{ r.sellingPrice | currency: 'INR' }}</td>
                    <td class="text-end">{{ r.stockValue | currency: 'INR' }}</td><td class="text-end">{{ r.retailValue | currency: 'INR' }}</td></tr>
                }
              </tbody>
            </table>
          </div></div></div>
        }
      }
      @case ('outstanding') {
        <div class="card"><div class="card-body"><div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th class="text-end">Total</th><th class="text-end">Paid</th><th class="text-end">Balance</th><th>Status</th><th class="text-end">Days</th></tr></thead>
            <tbody>
              @for (r of outstanding; track r.invoiceId) {
                <tr><td><a [routerLink]="['/invoices', r.invoiceId]">{{ r.invoiceNumber }}</a></td><td>{{ r.customerName }}</td>
                  <td>{{ r.invoiceDate | date: 'dd MMM yyyy' }}</td><td class="text-end">{{ r.grandTotal | currency: 'INR' }}</td>
                  <td class="text-end">{{ r.amountPaid | currency: 'INR' }}</td><td class="text-end fw-semibold text-danger">{{ r.balanceDue | currency: 'INR' }}</td>
                  <td><app-status-badge [status]="r.paymentStatus" /></td><td class="text-end">{{ r.daysOutstanding }}</td></tr>
              } @empty { <tr><td colspan="8" class="text-center text-muted py-3">No outstanding invoices.</td></tr> }
            </tbody>
            <tfoot><tr class="fw-bold"><td colspan="5">Total outstanding</td><td class="text-end text-danger">{{ outstandingTotal | currency: 'INR' }}</td><td colspan="2"></td></tr></tfoot>
          </table>
        </div></div></div>
      }
    }
  `,
})
export class ReportsComponent implements OnInit {
  private api = inject(ReportService);

  tabs: { key: Tab; label: string }[] = [
    { key: 'sales', label: 'Sales' },
    { key: 'products', label: 'Product-wise sales' },
    { key: 'purchases', label: 'Purchases' },
    { key: 'low', label: 'Low stock' },
    { key: 'valuation', label: 'Inventory valuation' },
    { key: 'outstanding', label: 'Outstanding invoices' },
  ];
  tab: Tab = 'sales';

  period: ReportPeriod = 'MONTHLY';
  from = '';
  to = '';

  sales: SalesRow[] = [];
  productSales: ProductSalesRow[] = [];
  purchases: PurchaseRow[] = [];
  lowStock: Product[] = [];
  valuation?: ValuationReport;
  outstanding: OutstandingRow[] = [];

  // chart data (kept in fields so the chart is not redrawn on every change detection)
  salesLabels: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  salesDatasets: any[] = [];
  productLabels: string[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  productDatasets: any[] = [];
  moneyOptions = { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } };
  horizontalOptions = { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true } } };

  get salesGrandTotal(): number { return this.sales.reduce((s, r) => s + r.totalSales, 0); }
  get salesInvoiceTotal(): number { return this.sales.reduce((s, r) => s + r.invoiceCount, 0); }
  get purchaseTotal(): number { return this.purchases.reduce((s, r) => s + r.totalAmount, 0); }
  get outstandingTotal(): number { return this.outstanding.reduce((s, r) => s + r.balanceDue, 0); }

  ngOnInit(): void { this.reload(); }

  open(t: Tab): void {
    this.tab = t;
    this.reload();
  }

  reload(): void {
    const from = this.from || undefined;
    const to = this.to || undefined;
    switch (this.tab) {
      case 'sales':
        this.api.sales(this.period, from, to).subscribe((rows) => {
          this.sales = rows;
          this.salesLabels = rows.map((r) => r.period);
          this.salesDatasets = [{ label: 'Sales (INR)', data: rows.map((r) => r.totalSales), backgroundColor: '#2563eb' }];
        });
        break;
      case 'products':
        this.api.productSales(from, to).subscribe((rows) => {
          this.productSales = rows;
          const top = rows.slice(0, 10);
          this.productLabels = top.map((r) => r.productName);
          this.productDatasets = [{ label: 'Sales (INR)', data: top.map((r) => r.totalSales), backgroundColor: '#16a34a' }];
        });
        break;
      case 'purchases':
        this.api.purchases(from, to).subscribe((rows) => (this.purchases = rows));
        break;
      case 'low':
        this.api.lowStock().subscribe((rows) => (this.lowStock = rows));
        break;
      case 'valuation':
        this.api.valuation().subscribe((v) => (this.valuation = v));
        break;
      case 'outstanding':
        this.api.outstanding().subscribe((rows) => (this.outstanding = rows));
        break;
    }
  }
}
