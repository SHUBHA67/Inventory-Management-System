import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PageResponse, Purchase, Supplier } from '../../core/models/api.models';
import { SupplierService } from '../../core/services/supplier.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-supplier-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, StatusBadgeComponent],
  template: `
    @if (supplier) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h4 class="mb-0">{{ supplier.name }}</h4>
        <div>
          <a routerLink="/suppliers" class="btn btn-outline-secondary btn-sm me-2">Back</a>
          <a [routerLink]="['/suppliers', supplier.id, 'edit']" class="btn btn-outline-primary btn-sm">Edit</a>
        </div>
      </div>

      <div class="card mb-3"><div class="card-body row">
        <div class="col-md-3"><small class="text-muted d-block">Phone</small>{{ supplier.phone || '-' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">Email</small>{{ supplier.email || '-' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">GST number</small>{{ supplier.gstNumber || '-' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">Address</small>{{ supplier.address || '-' }}</div>
      </div></div>

      <div class="card"><div class="card-body">
        <div class="d-flex justify-content-between mb-2">
          <h6 class="card-title mb-0">Purchase history</h6>
          <a routerLink="/purchases/new" class="btn btn-sm btn-primary">New purchase</a>
        </div>
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead><tr><th>Purchase #</th><th>Date</th><th class="text-end">Total</th><th>Status</th></tr></thead>
            <tbody>
              @for (p of items; track p.id) {
                <tr>
                  <td><a [routerLink]="['/purchases', p.id]">{{ p.purchaseNumber }}</a></td>
                  <td>{{ p.purchaseDate | date: 'dd MMM yyyy' }}</td>
                  <td class="text-end">{{ p.totalAmount | currency: 'INR' }}</td>
                  <td><app-status-badge [status]="p.status" /></td>
                </tr>
              } @empty {
                <tr><td colspan="4" class="text-center text-muted py-3">{{ loading ? 'Loading...' : 'No purchases yet.' }}</td></tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                        (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
      </div></div>
    }
  `,
})
export class SupplierDetailComponent extends PagedList<Purchase> implements OnInit {
  private api = inject(SupplierService);
  private route = inject(ActivatedRoute);

  supplier?: Supplier;
  private id = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit(): void {
    this.api.get(this.id).subscribe((s) => (this.supplier = s));
    this.load();
  }

  protected fetch(): Observable<PageResponse<Purchase>> {
    return this.api.purchases(this.id, this.pageQuery);
  }
}
