import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Invoice, PAYMENT_METHODS, Payment, PaymentRequest } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { PaymentService } from '../../core/services/payment.service';
import { ToastService } from '../../core/services/toast.service';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { downloadBlob, printBlob } from '../../shared/utils/file.util';
import { formValue, isInvalid, todayIso } from '../../shared/utils/form.util';

@Component({
  selector: 'app-invoice-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, StatusBadgeComponent, EnumLabelPipe],
  template: `
    @if (invoice) {
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h4 class="mb-0">
          {{ invoice.invoiceNumber }}
          <app-status-badge [status]="invoice.invoiceStatus" />
          <app-status-badge [status]="invoice.paymentStatus" />
        </h4>
        <div class="d-flex flex-wrap gap-2">
          <a routerLink="/invoices" class="btn btn-outline-secondary btn-sm">Back</a>
          <button class="btn btn-outline-primary btn-sm" (click)="downloadPdf()"><i class="bi bi-file-earmark-pdf me-1"></i>Download PDF</button>
          <button class="btn btn-outline-primary btn-sm" (click)="print()"><i class="bi bi-printer me-1"></i>Print</button>
          @if (invoice.invoiceStatus === 'DRAFT') {
            <button class="btn btn-success btn-sm" (click)="finalize()" [disabled]="busy"><i class="bi bi-check2-circle me-1"></i>Finalize</button>
            @if (auth.isAdmin()) {
              <button class="btn btn-outline-danger btn-sm" (click)="deleteDraft()" [disabled]="busy"><i class="bi bi-trash me-1"></i>Delete draft</button>
            }
          }
          @if (invoice.invoiceStatus !== 'CANCELLED' && auth.isAdmin()) {
            <button class="btn btn-danger btn-sm" (click)="cancel()" [disabled]="busy"><i class="bi bi-x-octagon me-1"></i>Cancel invoice</button>
          }
        </div>
      </div>

      @if (invoice.invoiceStatus === 'CANCELLED') {
        <div class="alert alert-dark">
          <strong>This invoice was cancelled</strong>
          @if (invoice.cancelledAt) { on {{ invoice.cancelledAt | date: 'dd MMM yyyy, HH:mm' }} }
          @if (invoice.cancelReason) { - reason: {{ invoice.cancelReason }} }
        </div>
      }

      <div class="row g-3 mb-3">
        <div class="col-md-6"><div class="card h-100"><div class="card-body">
          <small class="text-muted">Bill to</small>
          <div class="fw-semibold"><a [routerLink]="['/customers', invoice.customerId]">{{ invoice.customerName }}</a></div>
          @if (invoice.customerAddress) { <div>{{ invoice.customerAddress }}</div> }
          @if (invoice.customerGstNumber) { <div>GSTIN: {{ invoice.customerGstNumber }}</div> }
        </div></div></div>
        <div class="col-md-6"><div class="card h-100"><div class="card-body">
          <div class="d-flex justify-content-between"><span class="text-muted">Invoice date</span><span>{{ invoice.invoiceDate | date: 'dd MMM yyyy' }}</span></div>
          <div class="d-flex justify-content-between"><span class="text-muted">Tax type</span><span>{{ invoice.interState ? 'IGST (inter-state)' : 'CGST + SGST' }}</span></div>
          <div class="d-flex justify-content-between"><span class="text-muted">Finalized at</span><span>{{ invoice.finalizedAt ? (invoice.finalizedAt | date: 'dd MMM yyyy, HH:mm') : '-' }}</span></div>
          <div class="d-flex justify-content-between"><span class="text-muted">Notes</span><span>{{ invoice.notes || '-' }}</span></div>
        </div></div></div>
      </div>

      <div class="card mb-3"><div class="card-body">
        <div class="table-responsive">
          <table class="table mb-0">
            <thead><tr><th>#</th><th>Item</th><th class="text-end">Qty</th><th class="text-end">Rate</th><th class="text-end">Discount</th><th class="text-end">GST %</th><th class="text-end">GST amt</th><th class="text-end">Amount</th></tr></thead>
            <tbody>
              @for (it of invoice.items; track it.id; let n = $index) {
                <tr>
                  <td>{{ n + 1 }}</td>
                  <td>{{ it.productName }} <small class="text-muted">({{ it.sku }})</small></td>
                  <td class="text-end">{{ it.quantity }}</td>
                  <td class="text-end">{{ it.unitPrice | currency: 'INR' }}</td>
                  <td class="text-end">{{ it.discountAmount | currency: 'INR' }}</td>
                  <td class="text-end">{{ it.taxRate }}%</td>
                  <td class="text-end">{{ it.taxAmount | currency: 'INR' }}</td>
                  <td class="text-end">{{ it.totalAmount | currency: 'INR' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="row justify-content-end mt-3"><div class="col-md-5 col-lg-4">
          <div class="d-flex justify-content-between"><span>Subtotal</span><span>{{ invoice.subtotal | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between"><span>Discount</span><span>- {{ invoice.discount | currency: 'INR' }}</span></div>
          @if (invoice.interState) {
            <div class="d-flex justify-content-between"><span>IGST</span><span>{{ invoice.igstAmount | currency: 'INR' }}</span></div>
          } @else {
            <div class="d-flex justify-content-between"><span>CGST</span><span>{{ invoice.cgstAmount | currency: 'INR' }}</span></div>
            <div class="d-flex justify-content-between"><span>SGST</span><span>{{ invoice.sgstAmount | currency: 'INR' }}</span></div>
          }
          <div class="d-flex justify-content-between fw-bold border-top pt-1 fs-5"><span>Grand total</span><span>{{ invoice.grandTotal | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between text-success"><span>Paid</span><span>{{ invoice.amountPaid | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between fw-semibold text-danger"><span>Balance due</span><span>{{ invoice.balanceDue | currency: 'INR' }}</span></div>
        </div></div>
      </div></div>

      <!-- Payments: manual recording only (no payment gateway) -->
      <div class="card"><div class="card-body">
        <h6 class="card-title">Payments <small class="text-muted fw-normal">(recorded manually)</small></h6>

        @if (invoice.invoiceStatus === 'FINALIZED' && invoice.balanceDue > 0) {
          <form [formGroup]="payForm" (ngSubmit)="recordPayment()" class="row g-2 align-items-end mb-3" novalidate>
            <div class="col-md-2">
              <label class="form-label small mb-1">Amount *</label>
              <input type="number" step="0.01" class="form-control" formControlName="amount" [class.is-invalid]="payInvalid('amount')">
            </div>
            <div class="col-md-2">
              <label class="form-label small mb-1">Date</label>
              <input type="date" class="form-control" formControlName="paymentDate">
            </div>
            <div class="col-md-2">
              <label class="form-label small mb-1">Method *</label>
              <select class="form-select" formControlName="paymentMethod">
                @for (m of methods; track m) { <option [value]="m">{{ m | enumLabel }}</option> }
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label small mb-1">Notes</label>
              <input class="form-control" formControlName="notes" maxlength="255" placeholder="e.g. UPI ref 1234">
            </div>
            <div class="col-md-2"><button class="btn btn-primary w-100" type="submit" [disabled]="busy">Record payment</button></div>
          </form>
        }

        <div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead><tr><th>Date</th><th>Method</th><th class="text-end">Amount</th><th>Notes</th><th>By</th><th></th></tr></thead>
            <tbody>
              @for (p of payments; track p.id) {
                <tr>
                  <td>{{ p.paymentDate | date: 'dd MMM yyyy' }}</td>
                  <td>{{ p.paymentMethod | enumLabel }}</td>
                  <td class="text-end">{{ p.amount | currency: 'INR' }}</td>
                  <td>{{ p.notes }}</td>
                  <td>{{ p.createdBy }}</td>
                  <td class="text-end">
                    @if (auth.isAdmin()) {
                      <button class="btn btn-sm btn-outline-danger" (click)="deletePayment(p)" title="Remove payment"><i class="bi bi-trash"></i></button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6" class="text-center text-muted py-3">No payments recorded.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div></div>
    }
  `,
})
export class InvoiceDetailComponent implements OnInit {
  private api = inject(InvoiceService);
  private paymentApi = inject(PaymentService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  invoice?: Invoice;
  payments: Payment[] = [];
  methods = PAYMENT_METHODS;
  busy = false;
  private id = Number(this.route.snapshot.paramMap.get('id'));

  payForm = this.fb.group({
    amount: [0, [Validators.required, Validators.min(0.01)]],
    paymentDate: [todayIso()],
    paymentMethod: ['CASH', Validators.required],
    notes: [''],
  });

  payInvalid(name: string): boolean { return isInvalid(this.payForm, name); }

  ngOnInit(): void { this.reload(); }

  private reload(): void {
    this.api.get(this.id).subscribe((inv) => {
      this.invoice = inv;
      this.payForm.patchValue({ amount: inv.balanceDue });
    });
    this.paymentApi.byInvoice(this.id).subscribe((p) => (this.payments = p));
  }

  downloadPdf(): void {
    if (!this.invoice) return;
    const name = `${this.invoice.invoiceNumber}.pdf`;
    this.api.pdf(this.id, true).subscribe((blob) => downloadBlob(blob, name));
  }

  print(): void {
    this.api.pdf(this.id, false).subscribe((blob) => printBlob(blob));
  }

  async finalize(): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Finalize invoice',
      message: 'Finalizing deducts the sold quantities from stock. Continue?',
      confirmText: 'Finalize',
    });
    if (!ok) return;
    this.busy = true;
    this.api.finalize(this.id).subscribe({
      next: () => {
        this.busy = false;
        this.toast.success('Invoice finalized - stock updated');
        this.reload();
      },
      error: () => (this.busy = false),
    });
  }

  async cancel(): Promise<void> {
    const reason = await this.confirm.prompt({
      title: 'Cancel invoice',
      message: 'Cancelling restores the sold stock and keeps the invoice for your records.',
      inputLabel: 'Reason for cancellation',
      confirmText: 'Cancel invoice',
      danger: true,
    });
    if (!reason) return;
    this.busy = true;
    this.api.cancel(this.id, reason).subscribe({
      next: () => {
        this.busy = false;
        this.toast.success('Invoice cancelled - stock restored');
        this.reload();
      },
      error: () => (this.busy = false),
    });
  }

  async deleteDraft(): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete draft',
      message: 'Delete this draft invoice permanently?',
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.api.deleteDraft(this.id).subscribe(() => {
      this.toast.success('Draft deleted');
      this.router.navigate(['/invoices']);
    });
  }

  recordPayment(): void {
    if (this.payForm.invalid) {
      this.payForm.markAllAsTouched();
      return;
    }
    const payload = formValue<PaymentRequest>(this.payForm);
    this.busy = true;
    this.paymentApi.record(this.id, payload).subscribe({
      next: () => {
        this.busy = false;
        this.toast.success('Payment recorded');
        this.reload();
      },
      error: () => (this.busy = false),
    });
  }

  async deletePayment(p: Payment): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Remove payment',
      message: 'Remove this payment entry? The invoice balance will be recalculated.',
      confirmText: 'Remove',
      danger: true,
    });
    if (!ok) return;
    this.paymentApi.delete(p.id).subscribe(() => {
      this.toast.success('Payment removed');
      this.reload();
    });
  }
}
