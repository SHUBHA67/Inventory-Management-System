import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import {
  INVOICE_STATUSES, Invoice, InvoiceStatus, PAYMENT_STATUSES, PageResponse, PaymentStatus,
} from '../../core/models/api.models';
import { InvoiceService } from '../../core/services/invoice.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { PagedList } from '../../shared/paged-list';
import { downloadBlob } from '../../shared/utils/file.util';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PaginationComponent, StatusBadgeComponent, EnumLabelPipe],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">Invoices</h4>
      <a routerLink="/invoices/new" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>New invoice</a>
    </div>

    <div class="card mb-3"><div class="card-body row g-2">
      <div class="col-md-4"><input class="form-control" placeholder="Search invoice # or customer..." [(ngModel)]="search" (input)="onSearchInput()"></div>
      <div class="col-md-2">
        <select class="form-select" [(ngModel)]="status" (ngModelChange)="applyFilters()">
          <option value="">All statuses</option>
          @for (s of statuses; track s) { <option [value]="s">{{ s | enumLabel }}</option> }
        </select>
      </div>
      <div class="col-md-2">
        <select class="form-select" [(ngModel)]="paymentStatus" (ngModelChange)="applyFilters()">
          <option value="">All payments</option>
          @for (s of paymentStatuses; track s) { <option [value]="s">{{ s | enumLabel }}</option> }
        </select>
      </div>
      <div class="col-md-2"><input type="date" class="form-control" [(ngModel)]="from" (ngModelChange)="applyFilters()" title="From date"></div>
      <div class="col-md-2"><input type="date" class="form-control" [(ngModel)]="to" (ngModelChange)="applyFilters()" title="To date"></div>
    </div></div>

    <div class="card"><div class="card-body">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th class="sortable" (click)="sortBy('invoiceNumber')">Invoice # <i [class]="sortIcon('invoiceNumber')"></i></th>
              <th class="sortable" (click)="sortBy('customerName')">Customer <i [class]="sortIcon('customerName')"></i></th>
              <th class="sortable" (click)="sortBy('invoiceDate')">Date <i [class]="sortIcon('invoiceDate')"></i></th>
              <th class="sortable text-end" (click)="sortBy('grandTotal')">Total <i [class]="sortIcon('grandTotal')"></i></th>
              <th class="text-end">Balance</th>
              <th>Status</th><th>Payment</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (i of items; track i.id) {
              <tr>
                <td><a [routerLink]="['/invoices', i.id]">{{ i.invoiceNumber }}</a></td>
                <td>{{ i.customerName }}</td>
                <td>{{ i.invoiceDate | date: 'dd MMM yyyy' }}</td>
                <td class="text-end">{{ i.grandTotal | currency: 'INR' }}</td>
                <td class="text-end">{{ i.balanceDue | currency: 'INR' }}</td>
                <td><app-status-badge [status]="i.invoiceStatus" /></td>
                <td><app-status-badge [status]="i.paymentStatus" /></td>
                <td class="text-end text-nowrap">
                  <a class="btn btn-sm btn-outline-secondary me-1" [routerLink]="['/invoices', i.id]" title="View"><i class="bi bi-eye"></i></a>
                  <button class="btn btn-sm btn-outline-primary" (click)="pdf(i)" title="Download PDF"><i class="bi bi-file-earmark-pdf"></i></button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No invoices found.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class InvoiceListComponent extends PagedList<Invoice> implements OnInit {
  private api = inject(InvoiceService);

  statuses = INVOICE_STATUSES;
  paymentStatuses = PAYMENT_STATUSES;
  status: InvoiceStatus | '' = '';
  paymentStatus: PaymentStatus | '' = '';
  from = '';
  to = '';

  constructor() {
    super();
    this.sortField = 'id';
  }

  ngOnInit(): void { this.load(); }

  protected fetch(): Observable<PageResponse<Invoice>> {
    return this.api.search({
      ...this.pageQuery, search: this.search, status: this.status, paymentStatus: this.paymentStatus,
      from: this.from, to: this.to,
    });
  }

  pdf(i: Invoice): void {
    this.api.pdf(i.id, true).subscribe((blob) => downloadBlob(blob, `${i.invoiceNumber}.pdf`));
  }
}
