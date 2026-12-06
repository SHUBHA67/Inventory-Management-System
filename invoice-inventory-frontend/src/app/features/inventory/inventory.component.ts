import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { InventorySummary } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { InventoryService } from '../../core/services/inventory.service';
import { AdjustStockComponent } from './adjust-stock.component';
import { LowStockComponent } from './low-stock.component';
import { StockMovementsComponent } from './stock-movements.component';

type Tab = 'movements' | 'low' | 'adjust';

@Component({
  selector: 'app-inventory',
  standalone: true,
  imports: [CommonModule, StockMovementsComponent, LowStockComponent, AdjustStockComponent],
  template: `
    <h4 class="mb-3">Inventory</h4>

    @if (summary) {
      <div class="row g-3 mb-3">
        <div class="col-6 col-lg-3"><div class="card stat-card"><div class="card-body">
          <div class="text-muted small">Products / units</div>
          <div class="stat-value">{{ summary.totalProducts }} <small class="text-muted fs-6">/ {{ summary.totalUnits }}</small></div>
        </div></div></div>
        <div class="col-6 col-lg-3"><div class="card stat-card"><div class="card-body">
          <div class="text-muted small">Stock value (cost)</div>
          <div class="stat-value">{{ summary.inventoryValue | currency: 'INR' : 'symbol' : '1.0-0' }}</div>
        </div></div></div>
        <div class="col-6 col-lg-3"><div class="card stat-card"><div class="card-body">
          <div class="text-muted small">Stock value (retail)</div>
          <div class="stat-value">{{ summary.retailValue | currency: 'INR' : 'symbol' : '1.0-0' }}</div>
        </div></div></div>
        <div class="col-6 col-lg-3"><div class="card stat-card"><div class="card-body">
          <div class="text-muted small">Low stock / out of stock</div>
          <div class="stat-value"><span class="text-warning">{{ summary.lowStockCount }}</span> / <span class="text-danger">{{ summary.outOfStockCount }}</span></div>
        </div></div></div>
      </div>
    }

    <ul class="nav nav-tabs mb-3">
      <li class="nav-item"><button class="nav-link" [class.active]="tab === 'movements'" (click)="tab = 'movements'">Stock movements</button></li>
      <li class="nav-item"><button class="nav-link" [class.active]="tab === 'low'" (click)="tab = 'low'">Low-stock alerts</button></li>
      @if (auth.isAdmin()) {
        <li class="nav-item"><button class="nav-link" [class.active]="tab === 'adjust'" (click)="tab = 'adjust'">Adjust stock</button></li>
      }
    </ul>

    @switch (tab) {
      @case ('movements') { <app-stock-movements /> }
      @case ('low') { <app-low-stock /> }
      @case ('adjust') { <app-adjust-stock (adjusted)="onAdjusted()" /> }
    }
  `,
})
export class InventoryComponent implements OnInit {
  private api = inject(InventoryService);
  auth = inject(AuthService);

  tab: Tab = 'movements';
  summary?: InventorySummary;

  ngOnInit(): void { this.loadSummary(); }

  loadSummary(): void {
    this.api.summary().subscribe((s) => (this.summary = s));
  }

  onAdjusted(): void {
    this.loadSummary();
    this.tab = 'movements'; // re-creates the movements table, so the new entry is visible
  }
}
