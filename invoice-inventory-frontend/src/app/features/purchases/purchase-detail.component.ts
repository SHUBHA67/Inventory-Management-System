import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Purchase } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { PurchaseService } from '../../core/services/purchase.service';
import { ToastService } from '../../core/services/toast.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-purchase-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, StatusBadgeComponent],
  template: `
    @if (purchase) {
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h4 class="mb-0">{{ purchase.purchaseNumber }} <app-status-badge [status]="purchase.status" /></h4>
        <div class="d-flex gap-2">
          <a routerLink="/purchases" class="btn btn-outline-secondary btn-sm">Back</a>
          @if (purchase.status === 'PENDING') {
            <button class="btn btn-success btn-sm" (click)="receive()" [disabled]="busy"><i class="bi bi-box-arrow-in-down me-1"></i>Mark as received</button>
            @if (auth.isAdmin()) {
              <button class="btn btn-outline-danger btn-sm" (click)="cancel()" [disabled]="busy">Cancel purchase</button>
            }
          }
        </div>
      </div>

      <div class="card mb-3"><div class="card-body row">
        <div class="col-md-3"><small class="text-muted d-block">Supplier</small><a [routerLink]="['/suppliers', purchase.supplierId]">{{ purchase.supplierName }}</a></div>
        <div class="col-md-3"><small class="text-muted d-block">Purchase date</small>{{ purchase.purchaseDate | date: 'dd MMM yyyy' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">Received at</small>{{ purchase.receivedAt ? (purchase.receivedAt | date: 'dd MMM yyyy, HH:mm') : '-' }}</div>
        <div class="col-md-3"><small class="text-muted d-block">Notes</small>{{ purchase.notes || '-' }}</div>
      </div></div>

      <div class="card"><div class="card-body">
        <div class="table-responsive">
          <table class="table mb-0">
            <thead><tr><th>Product</th><th class="text-end">Qty</th><th class="text-end">Unit price</th><th class="text-end">GST %</th><th class="text-end">GST amt</th><th class="text-end">Total</th></tr></thead>
            <tbody>
              @for (i of purchase.items; track i.id) {
                <tr>
                  <td>{{ i.productName }}</td>
                  <td class="text-end">{{ i.quantity }}</td>
                  <td class="text-end">{{ i.unitPrice | currency: 'INR' }}</td>
                  <td class="text-end">{{ i.taxRate }}%</td>
                  <td class="text-end">{{ i.taxAmount | currency: 'INR' }}</td>
                  <td class="text-end">{{ i.totalAmount | currency: 'INR' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="row justify-content-end mt-3"><div class="col-md-4">
          <div class="d-flex justify-content-between"><span>Subtotal</span><span>{{ purchase.subtotal | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between"><span>GST</span><span>{{ purchase.taxAmount | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between fw-bold border-top pt-1"><span>Total</span><span>{{ purchase.totalAmount | currency: 'INR' }}</span></div>
        </div></div>
      </div></div>
    }
  `,
})
export class PurchaseDetailComponent implements OnInit {
  private api = inject(PurchaseService);
  private route = inject(ActivatedRoute);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  purchase?: Purchase;
  busy = false;
  private id = Number(this.route.snapshot.paramMap.get('id'));

  ngOnInit(): void { this.load(); }

  private load(): void {
    this.api.get(this.id).subscribe((p) => (this.purchase = p));
  }

  async receive(): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Receive purchase',
      message: 'Mark this purchase as received? Product stock will be increased. This can only be done once.',
      confirmText: 'Mark as received',
    });
    if (!ok) return;
    this.busy = true;
    this.api.receive(this.id).subscribe({
      next: (p) => {
        this.purchase = p;
        this.busy = false;
        this.toast.success('Purchase received - stock updated');
      },
      error: () => (this.busy = false),
    });
  }

  async cancel(): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Cancel purchase',
      message: 'Cancel this purchase? It will no longer be receivable.',
      confirmText: 'Cancel purchase',
      danger: true,
    });
    if (!ok) return;
    this.busy = true;
    this.api.cancel(this.id).subscribe({
      next: (p) => {
        this.purchase = p;
        this.busy = false;
        this.toast.success('Purchase cancelled');
      },
      error: () => (this.busy = false),
    });
  }
}
