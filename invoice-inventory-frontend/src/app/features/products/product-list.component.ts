import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Category, PageResponse, Product } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PaginationComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">Products</h4>
      <a routerLink="/products/new" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Add product</a>
    </div>

    <div class="card mb-3"><div class="card-body row g-2">
      <div class="col-md-6">
        <input class="form-control" placeholder="Search by name or SKU..." [(ngModel)]="search" (input)="onSearchInput()">
      </div>
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="categoryId" (ngModelChange)="applyFilters()">
          <option [ngValue]="null">All categories</option>
          @for (c of categories; track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
        </select>
      </div>
    </div></div>

    <div class="card"><div class="card-body">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead>
            <tr>
              <th class="sortable" (click)="sortBy('sku')">SKU <i [class]="sortIcon('sku')"></i></th>
              <th class="sortable" (click)="sortBy('name')">Name <i [class]="sortIcon('name')"></i></th>
              <th>Category</th>
              <th class="sortable text-end" (click)="sortBy('purchasePrice')">Purchase <i [class]="sortIcon('purchasePrice')"></i></th>
              <th class="sortable text-end" (click)="sortBy('sellingPrice')">Selling <i [class]="sortIcon('sellingPrice')"></i></th>
              <th class="text-end">GST</th>
              <th class="sortable text-end" (click)="sortBy('quantity')">Stock <i [class]="sortIcon('quantity')"></i></th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (p of items; track p.id) {
              <tr>
                <td><code>{{ p.sku }}</code></td>
                <td>{{ p.name }}</td>
                <td>{{ p.categoryName }}</td>
                <td class="text-end">{{ p.purchasePrice | currency: 'INR' }}</td>
                <td class="text-end">{{ p.sellingPrice | currency: 'INR' }}</td>
                <td class="text-end">{{ p.taxRate }}%</td>
                <td class="text-end">
                  <span [class]="'badge ' + (p.quantity === 0 ? 'text-bg-danger' : p.lowStock ? 'text-bg-warning' : 'text-bg-success')">{{ p.quantity }}</span>
                </td>
                <td class="text-end text-nowrap">
                  <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/products', p.id, 'edit']" title="Edit"><i class="bi bi-pencil"></i></a>
                  @if (auth.isAdmin()) {
                    <button class="btn btn-sm btn-outline-danger" (click)="remove(p)" title="Delete"><i class="bi bi-trash"></i></button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No products found.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class ProductListComponent extends PagedList<Product> implements OnInit {
  private api = inject(ProductService);
  private categoryApi = inject(CategoryService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  auth = inject(AuthService);

  categories: Category[] = [];
  categoryId: number | null = null;

  constructor() {
    super();
    this.sortField = 'id';
  }

  ngOnInit(): void {
    const fromUrl = this.route.snapshot.queryParamMap.get('categoryId');
    if (fromUrl) this.categoryId = Number(fromUrl);
    this.categoryApi.all().subscribe((c) => (this.categories = c));
    this.load();
  }

  protected fetch(): Observable<PageResponse<Product>> {
    return this.api.search({ ...this.pageQuery, search: this.search, categoryId: this.categoryId });
  }

  async remove(p: Product): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete product',
      message: `Delete "${p.name}" (${p.sku})? This cannot be undone.`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.api.delete(p.id).subscribe(() => {
      this.toast.success('Product deleted');
      this.load();
    });
  }
}
