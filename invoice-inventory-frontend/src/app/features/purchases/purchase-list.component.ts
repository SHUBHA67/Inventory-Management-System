import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PURCHASE_STATUSES, PageResponse, Purchase, PurchaseStatus, Supplier } from '../../core/models/api.models';
import { PurchaseService } from '../../core/services/purchase.service';
import { SupplierService } from '../../core/services/supplier.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-purchase-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PaginationComponent, StatusBadgeComponent, EnumLabelPipe],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">Purchases</h4>
      <a routerLink="/purchases/new" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>New purchase</a>
    </div>

    <div class="card mb-3"><div class="card-body row g-2">
      <div class="col-md-5"><input class="form-control" placeholder="Search by purchase number..." [(ngModel)]="search" (input)="onSearchInput()"></div>
      <div class="col-md-3">
        <select class="form-select" [(ngModel)]="status" (ngModelChange)="applyFilters()">
          <option value="">All statuses</option>
          @for (s of statuses; track s) { <option [value]="s">{{ s | enumLabel }}</option> }
        </select>
      </div>
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="supplierId" (ngModelChange)="applyFilters()">
          <option [ngValue]="null">All suppliers</option>
          @for (s of suppliers; track s.id) { <option [ngValue]="s.id">{{ s.name }}</option> }
        </select>
      </div>
    </div></div>

    <div class="card"><div class="card-body">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th class="sortable" (click)="sortBy('purchaseNumber')">Purchase # <i [class]="sortIcon('purchaseNumber')"></i></th>
              <th>Supplier</th>
              <th class="sortable" (click)="sortBy('purchaseDate')">Date <i [class]="sortIcon('purchaseDate')"></i></th>
              <th class="sortable text-end" (click)="sortBy('totalAmount')">Total <i [class]="sortIcon('totalAmount')"></i></th>
              <th>Status</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (p of items; track p.id) {
              <tr>
                <td><a [routerLink]="['/purchases', p.id]">{{ p.purchaseNumber }}</a></td>
                <td>{{ p.supplierName }}</td>
                <td>{{ p.purchaseDate | date: 'dd MMM yyyy' }}</td>
                <td class="text-end">{{ p.totalAmount | currency: 'INR' }}</td>
                <td><app-status-badge [status]="p.status" /></td>
                <td class="text-end"><a class="btn btn-sm btn-outline-secondary" [routerLink]="['/purchases', p.id]"><i class="bi bi-eye"></i></a></td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No purchases found.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class PurchaseListComponent extends PagedList<Purchase> implements OnInit {
  private api = inject(PurchaseService);
  private supplierApi = inject(SupplierService);

  statuses = PURCHASE_STATUSES;
  status: PurchaseStatus | '' = '';
  supplierId: number | null = null;
  suppliers: Supplier[] = [];

  constructor() {
    super();
    this.sortField = 'id';
  }

  ngOnInit(): void {
    this.supplierApi.all().subscribe((s) => (this.suppliers = s));
    this.load();
  }

  protected fetch(): Observable<PageResponse<Purchase>> {
    return this.api.search({ ...this.pageQuery, search: this.search, status: this.status, supplierId: this.supplierId });
  }
}
