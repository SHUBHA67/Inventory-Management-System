import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PageResponse, Product } from '../../core/models/api.models';
import { InventoryService } from '../../core/services/inventory.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-low-stock',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent],
  template: `
    <div class="card"><div class="card-body">
      <p class="text-muted small">Products whose stock is at or below their minimum threshold.</p>
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th>SKU</th><th>Product</th><th>Category</th>
              <th class="sortable text-end" (click)="sortBy('quantity')">In stock <i [class]="sortIcon('quantity')"></i></th>
              <th class="text-end">Minimum</th><th class="text-end">Shortfall</th><th></th>
            </tr>
          </thead>
          <tbody>
            @for (p of items; track p.id) {
              <tr>
                <td><code>{{ p.sku }}</code></td>
                <td>{{ p.name }}</td>
                <td>{{ p.categoryName }}</td>
                <td class="text-end"><span [class]="'badge ' + (p.quantity === 0 ? 'text-bg-danger' : 'text-bg-warning')">{{ p.quantity }}</span></td>
                <td class="text-end">{{ p.minimumStock }}</td>
                <td class="text-end">{{ p.minimumStock - p.quantity }}</td>
                <td class="text-end"><a routerLink="/purchases/new" class="btn btn-sm btn-outline-primary">Reorder</a></td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No low-stock products. Great!' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class LowStockComponent extends PagedList<Product> implements OnInit {
  private api = inject(InventoryService);

  constructor() {
    super();
    this.sortField = 'quantity';
    this.sortDir = 'asc';
  }

  ngOnInit(): void { this.load(); }

  protected fetch(): Observable<PageResponse<Product>> {
    return this.api.lowStock(this.pageQuery);
  }
}
