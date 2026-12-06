import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdjustmentRequest, Product } from '../../core/models/api.models';
import { InventoryService } from '../../core/services/inventory.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { formValue, isInvalid } from '../../shared/utils/form.util';

@Component({
  selector: 'app-adjust-stock',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card" style="max-width:640px"><div class="card-body">
      <h6 class="card-title">Manual stock adjustment</h6>
      <p class="text-muted small">Use this for damaged goods, stock-take corrections etc. Every adjustment is logged with your reason.</p>
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="mb-3">
          <label class="form-label">Product *</label>
          <select class="form-select" formControlName="productId" [class.is-invalid]="invalid('productId')">
            <option [ngValue]="null">Select product...</option>
            @for (p of products; track p.id) { <option [ngValue]="p.id">{{ p.name }} ({{ p.sku }}) - stock {{ p.quantity }}</option> }
          </select>
          <div class="invalid-feedback">Choose a product.</div>
        </div>
        <div class="row g-3 mb-3">
          <div class="col-md-6">
            <label class="form-label">Adjustment *</label>
            <select class="form-select" formControlName="type">
              <option value="INCREASE">Increase stock (+)</option>
              <option value="DECREASE">Decrease stock (−)</option>
            </select>
          </div>
          <div class="col-md-6">
            <label class="form-label">Quantity *</label>
            <input type="number" min="1" class="form-control" formControlName="quantity" [class.is-invalid]="invalid('quantity')">
            <div class="invalid-feedback">Enter at least 1.</div>
          </div>
        </div>
        <div class="mb-3">
          <label class="form-label">Reason *</label>
          <input class="form-control" formControlName="reason" maxlength="255" [class.is-invalid]="invalid('reason')" placeholder="e.g. 3 units damaged in transit">
          <div class="invalid-feedback">A reason is required.</div>
        </div>
        <button class="btn btn-primary" type="submit" [disabled]="saving">Apply adjustment</button>
      </form>
    </div></div>
  `,
})
export class AdjustStockComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(InventoryService);
  private productApi = inject(ProductService);
  private toast = inject(ToastService);

  @Output() adjusted = new EventEmitter<void>();

  products: Product[] = [];
  saving = false;

  form = this.fb.group({
    productId: [null as number | null, Validators.required],
    type: ['INCREASE', Validators.required],
    quantity: [1, [Validators.required, Validators.min(1)]],
    reason: ['', [Validators.required, Validators.maxLength(255)]],
  });

  invalid(name: string): boolean { return isInvalid(this.form, name); }

  ngOnInit(): void {
    this.productApi.all().subscribe((p) => (this.products = p));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = formValue<AdjustmentRequest>(this.form);
    this.saving = true;
    this.api.adjust(payload).subscribe({
      next: () => {
        this.saving = false;
        this.toast.success('Stock adjusted');
        this.adjusted.emit();
      },
      error: () => (this.saving = false),
    });
  }
}
