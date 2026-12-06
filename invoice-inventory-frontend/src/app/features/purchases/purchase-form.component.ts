import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Product, PurchaseRequest, Supplier } from '../../core/models/api.models';
import { ProductService } from '../../core/services/product.service';
import { PurchaseService } from '../../core/services/purchase.service';
import { SupplierService } from '../../core/services/supplier.service';
import { ToastService } from '../../core/services/toast.service';
import { formValue, isInvalid, todayIso } from '../../shared/utils/form.util';

@Component({
  selector: 'app-purchase-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">New purchase</h4>
      <a routerLink="/purchases" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left me-1"></i>Back</a>
    </div>

    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="card mb-3"><div class="card-body row g-3">
        <div class="col-md-5">
          <label class="form-label">Supplier *</label>
          <select class="form-select" formControlName="supplierId" [class.is-invalid]="invalid('supplierId')">
            <option [ngValue]="null">Select supplier...</option>
            @for (s of suppliers; track s.id) { <option [ngValue]="s.id">{{ s.name }}</option> }
          </select>
          <div class="invalid-feedback">Choose a supplier.</div>
        </div>
        <div class="col-md-3">
          <label class="form-label">Purchase date</label>
          <input type="date" class="form-control" formControlName="purchaseDate">
        </div>
        <div class="col-md-4">
          <label class="form-label">Notes</label>
          <input class="form-control" formControlName="notes" maxlength="255">
        </div>
      </div></div>

      <div class="card mb-3"><div class="card-body">
        <div class="d-flex justify-content-between mb-2">
          <h6 class="card-title mb-0">Items</h6>
          <button type="button" class="btn btn-sm btn-outline-primary" (click)="addItem()"><i class="bi bi-plus-lg me-1"></i>Add item</button>
        </div>
        <div class="table-responsive">
          <table class="table align-middle mb-0">
            <thead><tr><th style="min-width:240px">Product</th><th style="width:110px">Qty</th><th style="width:140px">Unit price</th><th style="width:110px">GST %</th><th class="text-end">Line total</th><th></th></tr></thead>
            <tbody formArrayName="items">
              @for (row of items.controls; track row; let i = $index) {
                <tr [formGroupName]="i">
                  <td>
                    <select class="form-select" formControlName="productId" [class.is-invalid]="rowInvalid(i, 'productId')">
                      <option [ngValue]="null">Select product...</option>
                      @for (p of products; track p.id) { <option [ngValue]="p.id">{{ p.name }} ({{ p.sku }})</option> }
                    </select>
                  </td>
                  <td><input type="number" min="1" class="form-control" formControlName="quantity" [class.is-invalid]="rowInvalid(i, 'quantity')"></td>
                  <td><input type="number" step="0.01" min="0" class="form-control" formControlName="unitPrice" [class.is-invalid]="rowInvalid(i, 'unitPrice')"></td>
                  <td><input type="number" step="0.01" min="0" max="100" class="form-control" formControlName="taxRate"></td>
                  <td class="text-end">{{ lineTotal(i) | currency: 'INR' }}</td>
                  <td class="text-end"><button type="button" class="btn btn-sm btn-outline-danger" (click)="removeItem(i)" [disabled]="items.length === 1"><i class="bi bi-x-lg"></i></button></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <div class="row justify-content-end mt-3">
          <div class="col-md-4">
            <div class="d-flex justify-content-between"><span>Subtotal</span><span>{{ subtotal | currency: 'INR' }}</span></div>
            <div class="d-flex justify-content-between"><span>GST</span><span>{{ tax | currency: 'INR' }}</span></div>
            <div class="d-flex justify-content-between fw-bold border-top pt-1"><span>Total</span><span>{{ subtotal + tax | currency: 'INR' }}</span></div>
          </div>
        </div>
      </div></div>

      <button class="btn btn-primary me-2" type="submit" [disabled]="saving">
        @if (saving) { <span class="spinner-border spinner-border-sm me-1"></span> } Save purchase
      </button>
      <span class="text-muted small">Stock increases only after you mark the purchase as <strong>received</strong>.</span>
    </form>
  `,
})
export class PurchaseFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(PurchaseService);
  private supplierApi = inject(SupplierService);
  private productApi = inject(ProductService);
  private router = inject(Router);
  private toast = inject(ToastService);

  suppliers: Supplier[] = [];
  products: Product[] = [];
  saving = false;

  form = this.fb.group({
    supplierId: [null as number | null, Validators.required],
    purchaseDate: [todayIso()],
    notes: [''],
    items: this.fb.array([this.newItem()]),
  });

  get items(): FormArray { return this.form.get('items') as FormArray; }

  ngOnInit(): void {
    this.supplierApi.all().subscribe((s) => (this.suppliers = s));
    this.productApi.all().subscribe((p) => (this.products = p));
  }

  invalid(name: string): boolean { return isInvalid(this.form, name); }
  rowInvalid(i: number, name: string): boolean { return isInvalid(this.items.at(i), name); }

  private newItem(): FormGroup {
    const group = this.fb.group({
      productId: [null as number | null, Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      unitPrice: [0, [Validators.required, Validators.min(0)]],
      taxRate: [18, [Validators.min(0), Validators.max(100)]],
    });
    // When a product is chosen, pre-fill its purchase price and GST rate.
    group.controls.productId.valueChanges.subscribe((id) => {
      const p = this.products.find((x) => x.id === id);
      if (p) group.patchValue({ unitPrice: p.purchasePrice, taxRate: p.taxRate });
    });
    return group;
  }

  addItem(): void { this.items.push(this.newItem()); }
  removeItem(i: number): void { this.items.removeAt(i); }

  lineBase(i: number): number {
    const v = this.items.at(i).value;
    return (Number(v.quantity) || 0) * (Number(v.unitPrice) || 0);
  }

  lineTotal(i: number): number {
    const v = this.items.at(i).value;
    return this.lineBase(i) * (1 + (Number(v.taxRate) || 0) / 100);
  }

  get subtotal(): number {
    return this.items.controls.reduce((sum, _c, i) => sum + this.lineBase(i), 0);
  }

  get tax(): number {
    return this.items.controls.reduce((sum, c, i) => sum + this.lineBase(i) * ((Number(c.value.taxRate) || 0) / 100), 0);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Please fix the highlighted fields.');
      return;
    }
    const payload = formValue<PurchaseRequest>(this.form);
    this.saving = true;
    this.api.create(payload).subscribe({
      next: (p) => {
        this.toast.success(`Purchase ${p.purchaseNumber} created`);
        this.router.navigate(['/purchases', p.id]);
      },
      error: () => (this.saving = false),
    });
  }
}
