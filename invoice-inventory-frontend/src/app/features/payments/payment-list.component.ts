import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PageResponse, Payment } from '../../core/models/api.models';
import { PaymentService } from '../../core/services/payment.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-payment-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PaginationComponent, EnumLabelPipe],
  template: `
    <h4 class="mb-1">Payments</h4>
    <p class="text-muted">All manually recorded payments. To add a payment, open an invoice.</p>
    <div class="card"><div class="card-body">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th class="sortable" (click)="sortBy('paymentDate')">Date <i [class]="sortIcon('paymentDate')"></i></th>
              <th>Invoice</th><th>Method</th>
              <th class="sortable text-end" (click)="sortBy('amount')">Amount <i [class]="sortIcon('amount')"></i></th>
              <th>Notes</th><th>Recorded by</th>
            </tr>
          </thead>
          <tbody>
            @for (p of items; track p.id) {
              <tr>
                <td>{{ p.paymentDate | date: 'dd MMM yyyy' }}</td>
                <td><a [routerLink]="['/invoices', p.invoiceId]">{{ p.invoiceNumber }}</a></td>
                <td>{{ p.paymentMethod | enumLabel }}</td>
                <td class="text-end">{{ p.amount | currency: 'INR' }}</td>
                <td>{{ p.notes }}</td>
                <td>{{ p.createdBy }}</td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No payments recorded yet.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class PaymentListComponent extends PagedList<Payment> implements OnInit {
  private api = inject(PaymentService);

  constructor() {
    super();
    this.sortField = 'id';
  }

  ngOnInit(): void { this.load(); }

  protected fetch(): Observable<PageResponse<Payment>> {
    return this.api.all(this.pageQuery);
  }
}
