import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Customer, InvoiceRequest, Product } from '../../core/models/api.models';
import { CustomerService } from '../../core/services/customer.service';
import { InvoiceService } from '../../core/services/invoice.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { formValue, isInvalid, todayIso } from '../../shared/utils/form.util';

interface Line { product?: Product; qty: number; base: number; discount: number; tax: number; total: number; overStock: boolean; }
interface Calc { lines: Line[]; subtotal: number; discount: number; tax: number; cgst: number; sgst: number; igst: number; grand: number; }

const r2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    @let c = calc;
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">New invoice</h4>
      <a routerLink="/invoices" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left me-1"></i>Back</a>
    </div>

    <form [formGroup]="form" novalidate>
      <div class="card mb-3"><div class="card-body row g-3">
        <div class="col-md-5">
          <label class="form-label">Customer *</label>
          <select class="form-select" formControlName="customerId" [class.is-invalid]="invalid('customerId')">
            <option [ngValue]="null">Select customer...</option>
            @for (cu of customers; track cu.id) { <option [ngValue]="cu.id">{{ cu.name }}</option> }
          </select>
          <div class="invalid-feedback">Choose a customer.</div>
        </div>
        <div class="col-md-3">
          <label class="form-label">Invoice date</label>
          <input type="date" class="form-control" formControlName="invoiceDate">
        </div>
        <div class="col-md-4">
          <label class="form-label">Tax type</label>
          <select class="form-select" formControlName="interState">
            <option [ngValue]="false">Same state (CGST + SGST)</option>
            <option [ngValue]="true">Different state (IGST)</option>
          </select>
        </div>
        <div class="col-md-8">
          <label class="form-label">Notes</label>
          <input class="form-control" formControlName="notes" maxlength="255">
        </div>
        <div class="col-md-4">
          <label class="form-label">Discount (INR, on subtotal)</label>
          <input type="number" step="0.01" min="0" class="form-control" formControlName="discount" [class.is-invalid]="invalid('discount')">
          <div class="invalid-feedback">Discount cannot be negative.</div>
        </div>
      </div></div>

      <div class="card mb-3"><div class="card-body">
        <div class="d-flex justify-content-between mb-2">
          <h6 class="card-title mb-0">Items</h6>
          <button type="button" class="btn btn-sm btn-outline-primary" (click)="addItem()"><i class="bi bi-plus-lg me-1"></i>Add item</button>
        </div>
        <div class="table-responsive">
          <table class="table align-middle mb-0">
            <thead>
              <tr>
                <th style="min-width:260px">Product</th><th style="width:110px">Qty</th>
                <th class="text-end">Unit price</th><th class="text-end">GST</th><th class="text-end">Line total</th><th></th>
              </tr>
            </thead>
            <tbody formArrayName="items">
              @for (row of items.controls; track row; let i = $index) {
                <tr [formGroupName]="i">
                  <td>
                    <select class="form-select" formControlName="productId" [class.is-invalid]="rowInvalid(i, 'productId')">
                      <option [ngValue]="null">Select product...</option>
                      @for (p of products; track p.id) {
                        <option [ngValue]="p.id" [disabled]="p.quantity === 0">{{ p.name }} ({{ p.sku }}) - stock {{ p.quantity }}</option>
                      }
                    </select>
                  </td>
                  <td>
                    <input type="number" min="1" class="form-control" formControlName="quantity" [class.is-invalid]="rowInvalid(i, 'quantity') || c.lines[i]?.overStock">
                    @if (c.lines[i]?.overStock) { <div class="text-danger small">Only {{ c.lines[i].product?.quantity }} in stock</div> }
                  </td>
                  <td class="text-end">{{ c.lines[i]?.product ? (c.lines[i].product!.sellingPrice | currency: 'INR') : '-' }}</td>
                  <td class="text-end">{{ c.lines[i]?.product ? (c.lines[i].product!.taxRate + '%') : '-' }}</td>
                  <td class="text-end">{{ c.lines[i]?.total | currency: 'INR' }}</td>
                  <td class="text-end"><button type="button" class="btn btn-sm btn-outline-danger" (click)="removeItem(i)" [disabled]="items.length === 1"><i class="bi bi-x-lg"></i></button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="row justify-content-end mt-3"><div class="col-md-5 col-lg-4">
          <div class="d-flex justify-content-between"><span>Subtotal</span><span>{{ c.subtotal | currency: 'INR' }}</span></div>
          <div class="d-flex justify-content-between"><span>Discount</span><span>- {{ c.discount | currency: 'INR' }}</span></div>
          @if (form.get('interState')?.value) {
            <div class="d-flex justify-content-between"><span>IGST</span><span>{{ c.igst | currency: 'INR' }}</span></div>
          } @else {
            <div class="d-flex justify-content-between"><span>CGST</span><span>{{ c.cgst | currency: 'INR' }}</span></div>
            <div class="d-flex justify-content-between"><span>SGST</span><span>{{ c.sgst | currency: 'INR' }}</span></div>
          }
          <div class="d-flex justify-content-between fw-bold border-top pt-1 fs-5"><span>Grand total</span><span>{{ c.grand | currency: 'INR' }}</span></div>
          <div class="text-muted small mt-1">Estimate only - the server calculates the final amounts.</div>
        </div></div>
      </div></div>

      <button type="button" class="btn btn-success me-2" (click)="submit(true)" [disabled]="saving">
        @if (saving) { <span class="spinner-border spinner-border-sm me-1"></span> }
        <i class="bi bi-check2-circle me-1"></i>Save &amp; finalize (deduct stock)
      </button>
      <button type="button" class="btn btn-outline-primary" (click)="submit(false)" [disabled]="saving">Save as draft</button>
    </form>
  `,
})
export class InvoiceFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(InvoiceService);
  private customerApi = inject(CustomerService);
  private productApi = inject(ProductService);
  private router = inject(Router);
  private toast = inject(ToastService);

  customers: Customer[] = [];
  products: Product[] = [];
  saving = false;

  form = this.fb.group({
    customerId: [null as number | null, Validators.required],
    invoiceDate: [todayIso()],
    interState: [false],
    discount: [0, Validators.min(0)],
    notes: [''],
    items: this.fb.array([this.newItem()]),
  });

  get items(): FormArray { return this.form.get('items') as FormArray; }

  ngOnInit(): void {
    this.customerApi.all().subscribe((c) => (this.customers = c));
    this.productApi.all().subscribe((p) => (this.products = p));
  }

  invalid(name: string): boolean { return isInvalid(this.form, name); }
  rowInvalid(i: number, name: string): boolean { return isInvalid(this.items.at(i), name); }

  private newItem(): FormGroup {
    return this.fb.group({
      productId: [null as number | null, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
    });
  }

  addItem(): void { this.items.push(this.newItem()); }
  removeItem(i: number): void { this.items.removeAt(i); }

  /**
   * Live preview that mirrors the server's formula:
   *   line base = price x qty;  discount is shared across lines in proportion to line base;
   *   tax = (base - line discount) x GST%;  grand total = subtotal - discount + tax.
   */
  get calc(): Calc {
    const interState = !!this.form.get('interState')?.value;
    const lines: Line[] = this.items.controls.map((ctrl) => {
      const product = this.products.find((p) => p.id === ctrl.value.productId);
      const qty = Number(ctrl.value.quantity) || 0;
      const base = r2((product?.sellingPrice ?? 0) * qty);
      return { product, qty, base, discount: 0, tax: 0, total: base, overStock: !!product && qty > product.quantity };
    });
    const subtotal = r2(lines.reduce((s, l) => s + l.base, 0));
    const discount = Math.min(Math.max(Number(this.form.get('discount')?.value) || 0, 0), subtotal);

    let allocated = 0;
    let tax = 0;
    lines.forEach((l, idx) => {
      l.discount = subtotal === 0 ? 0 : idx === lines.length - 1 ? r2(discount - allocated) : r2((discount * l.base) / subtotal);
      allocated += l.discount;
      const taxable = l.base - l.discount;
      l.tax = r2((taxable * (l.product?.taxRate ?? 0)) / 100);
      l.total = r2(taxable + l.tax);
      tax += l.tax;
    });
    tax = r2(tax);
    const cgst = interState ? 0 : r2(tax / 2);
    return {
      lines, subtotal, discount, tax,
      cgst, sgst: interState ? 0 : r2(tax - cgst), igst: interState ? tax : 0,
      grand: r2(subtotal - discount + tax),
    };
  }

  submit(finalizeNow: boolean): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Please fix the highlighted fields.');
      return;
    }
    const payload = formValue<InvoiceRequest>(this.form);
    this.saving = true;
    this.api.create(payload, finalizeNow).subscribe({
      next: (inv) => {
        this.toast.success(finalizeNow ? `Invoice ${inv.invoiceNumber} finalized` : `Draft ${inv.invoiceNumber} saved`);
        this.router.navigate(['/invoices', inv.id]);
      },
      error: () => (this.saving = false),
    });
  }
}
