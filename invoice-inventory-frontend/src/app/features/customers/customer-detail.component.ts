import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Customer, Invoice, PageResponse } from '../../core/models/api.models';
import { CustomerService } from '../../core/services/customer.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-customer-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, StatusBadgeComponent],
  template: `
    @if (customer) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h4 class="mb-0">{{ customer.name }}</h4>
        <div>
          <a routerLink="/customers" class="btn btn-outline-secondary btn-sm me-2">Back</a>
          <a [routerLink]="['/customers', customer.id, 'edit']" class="btn btn-outline-primary btn-sm">Edit</a>
        </div>
      </div>

      <div class="card mb-3"><div class="card-body row">
        <div class="col-md-3"><small class="text-muted d-block">Phone</small>{{ customer.phone || '-' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">Email</small>{{ customer.email || '-' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">GST number</small>{{ customer.gstNumber || '-' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">Address</small>{{ customer.address || '-' }}</div>
      </div></div>

      <div class="card"><div class="card-body">
        <div class="d-flex justify-content-between mb-2">
          <h6 class="card-title mb-0">Invoices / purchase history</h6>
          <a routerLink="/invoices/new" class="btn btn-sm btn-primary">New invoice</a>
        </div>
        <div class="table-responsive">
          <table class="table table-hover mb-0">
            <thead><tr><th>Invoice #</th><th>Date</th><th class="text-end">Total</th><th class="text-end">Balance</th><th>Status</th><th>Payment</th></tr></thead>
            <tbody>
              @for (i of items; track i.id) {
                <tr>
                  <td><a [routerLink]="['/invoices', i.id]">{{ i.invoiceNumber }}</a></td>
                  <td>{{ i.invoiceDate | date: 'dd MMM yyyy' }}</td>
                  <td class="text-end">{{ i.grandTotal | currency: 'INR' }}</td>
                  <td class="text-end">{{ i.balanceDue | currency: 'INR' }}</td>
                  <td><app-status-badge [status]="i.invoiceStatus" /></td>
                  <td><app-status-badge [status]="i.paymentStatus" /></td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center text-muted py-3">{{ loading ? 'Loading...' : 'No invoices yet.' }}</td></tr>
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
export class CustomerDetailComponent extends PagedList<Invoice> implements OnInit {
  private api = inject(CustomerService);
  private route = inject(ActivatedRoute);

  customer?: Customer;
  private id = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit(): void {
    this.api.get(this.id).subscribe((c) => (this.customer = c));
    this.load();
  }

  protected fetch(): Observable<PageResponse<Invoice>> {
    return this.api.invoices(this.id, this.pageQuery);
  }
}
