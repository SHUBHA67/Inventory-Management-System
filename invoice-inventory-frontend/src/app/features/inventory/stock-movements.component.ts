import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { MOVEMENT_TYPES, MovementType, PageResponse, Product, StockMovement } from '../../core/models/api.models';
import { InventoryService } from '../../core/services/inventory.service';
import { ProductService } from '../../core/services/product.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-stock-movements',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PaginationComponent, EnumLabelPipe],
  template: `
    <div class="card mb-3"><div class="card-body row g-2">
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="productId" (ngModelChange)="applyFilters()">
          <option [ngValue]="null">All products</option>
          @for (p of products; track p.id) { <option [ngValue]="p.id">{{ p.name }} ({{ p.sku }})</option> }
        </select>
      </div>
      <div class="col-md-3">
        <select class="form-select" [(ngModel)]="type" (ngModelChange)="applyFilters()">
          <option value="">All movement types</option>
          @for (t of types; track t) { <option [value]="t">{{ t | enumLabel }}</option> }
        </select>
      </div>
      <div class="col-md-2"><input type="date" class="form-control" [(ngModel)]="from" (ngModelChange)="applyFilters()" title="From"></div>
      <div class="col-md-2"><input type="date" class="form-control" [(ngModel)]="to" (ngModelChange)="applyFilters()" title="To"></div>
    </div></div>

    <div class="card"><div class="card-body">
      <div class="table-responsive">
        <table class="table table-hover table-sm mb-0">
          <thead>
            <tr>
              <th class="sortable" (click)="sortBy('createdAt')">When <i [class]="sortIcon('createdAt')"></i></th>
              <th>Product</th><th>Type</th>
              <th class="text-end">Change</th><th class="text-end">Balance</th>
              <th>Reference</th><th>Reason</th><th>By</th>
            </tr>
          </thead>
          <tbody>
            @for (m of items; track m.id) {
              <tr>
                <td class="text-nowrap">{{ m.createdAt | date: 'dd MMM yyyy, HH:mm' }}</td>
                <td>{{ m.productName }} <small class="text-muted">({{ m.sku }})</small></td>
                <td><span [class]="'badge ' + (m.quantityChange > 0 ? 'text-bg-success' : 'text-bg-danger')">{{ m.movementType | enumLabel }}</span></td>
                <td class="text-end fw-semibold" [class.text-success]="m.quantityChange > 0" [class.text-danger]="m.quantityChange < 0">
                  {{ m.quantityChange > 0 ? '+' : '' }}{{ m.quantityChange }}
                </td>
                <td class="text-end">{{ m.balanceAfter }}</td>
                <td>
                  @if (m.referenceType === 'INVOICE' && m.referenceId) { <a [routerLink]="['/invoices', m.referenceId]">Invoice #{{ m.referenceId }}</a> }
                  @else if (m.referenceType === 'PURCHASE' && m.referenceId) { <a [routerLink]="['/purchases', m.referenceId]">Purchase #{{ m.referenceId }}</a> }
                  @else { {{ m.referenceType | enumLabel }} }
                </td>
                <td>{{ m.reason }}</td>
                <td>{{ m.createdBy }}</td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No stock movements found.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class StockMovementsComponent extends PagedList<StockMovement> implements OnInit {
  private api = inject(InventoryService);
  private productApi = inject(ProductService);

  types = MOVEMENT_TYPES;
  products: Product[] = [];
  productId: number | null = null;
  type: MovementType | '' = '';
  from = '';
  to = '';

  constructor() {
    super();
    this.sortField = 'id';
  }

  ngOnInit(): void {
    this.productApi.all().subscribe((p) => (this.products = p));
    this.load();
  }

  protected fetch(): Observable<PageResponse<StockMovement>> {
    return this.api.movements({ ...this.pageQuery, productId: this.productId, type: this.type, from: this.from, to: this.to });
  }
}
