import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Category, ProductRequest } from '../../core/models/api.models';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { formValue, isInvalid } from '../../shared/utils/form.util';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">{{ id ? 'Edit product' : 'New product' }}</h4>
      <a routerLink="/products" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left me-1"></i>Back</a>
    </div>

    <div class="card"><div class="card-body">
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Name *</label>
            <input class="form-control" formControlName="name" [class.is-invalid]="invalid('name')">
            <div class="invalid-feedback">Product name is required.</div>
          </div>
          <div class="col-md-3">
            <label class="form-label">SKU *</label>
            <input class="form-control text-uppercase" formControlName="sku" [class.is-invalid]="invalid('sku')">
            <div class="invalid-feedback">SKU is required.</div>
          </div>
          <div class="col-md-3">
            <label class="form-label">Category *</label>
            <select class="form-select" formControlName="categoryId" [class.is-invalid]="invalid('categoryId')">
              <option [ngValue]="null">Select...</option>
              @for (c of categories; track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
            </select>
            <div class="invalid-feedback">Choose a category.</div>
          </div>
          <div class="col-12">
            <label class="form-label">Description</label>
            <textarea class="form-control" rows="2" formControlName="description"></textarea>
          </div>
          <div class="col-md-3">
            <label class="form-label">Purchase price *</label>
            <input type="number" step="0.01" class="form-control" formControlName="purchasePrice" [class.is-invalid]="invalid('purchasePrice')">
            <div class="invalid-feedback">Enter a price of 0 or more.</div>
          </div>
          <div class="col-md-3">
            <label class="form-label">Selling price *</label>
            <input type="number" step="0.01" class="form-control" formControlName="sellingPrice" [class.is-invalid]="invalid('sellingPrice')">
            <div class="invalid-feedback">Enter a price of 0 or more.</div>
          </div>
          <div class="col-md-2">
            <label class="form-label">GST % *</label>
            <input type="number" step="0.01" class="form-control" formControlName="taxRate" [class.is-invalid]="invalid('taxRate')">
            <div class="invalid-feedback">0 – 100.</div>
          </div>
          <div class="col-md-2">
            <label class="form-label">{{ id ? 'Current stock' : 'Opening stock' }}</label>
            <input type="number" class="form-control" formControlName="quantity">
            @if (id) { <div class="form-text">Change via Purchases / Inventory.</div> }
          </div>
          <div class="col-md-2">
            <label class="form-label">Minimum stock</label>
            <input type="number" class="form-control" formControlName="minimumStock" [class.is-invalid]="invalid('minimumStock')">
            <div class="invalid-feedback">0 or more.</div>
          </div>
        </div>
        <div class="mt-4">
          <button class="btn btn-primary me-2" type="submit" [disabled]="saving">
            @if (saving) { <span class="spinner-border spinner-border-sm me-1"></span> }
            {{ id ? 'Update' : 'Create' }}
          </button>
          <a routerLink="/products" class="btn btn-outline-secondary">Cancel</a>
        </div>
      </form>
    </div></div>
  `,
})
export class ProductFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ProductService);
  private categoryApi = inject(CategoryService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  id: number | null = null;
  saving = false;
  categories: Category[] = [];

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(200)]],
    sku: ['', [Validators.required, Validators.maxLength(50)]],
    description: [''],
    categoryId: [null as number | null, Validators.required],
    purchasePrice: [0, [Validators.required, Validators.min(0)]],
    sellingPrice: [0, [Validators.required, Validators.min(0)]],
    taxRate: [18, [Validators.required, Validators.min(0), Validators.max(100)]],
    quantity: [0, [Validators.min(0)]],
    minimumStock: [5, [Validators.min(0)]],
  });

  invalid(name: string): boolean { return isInvalid(this.form, name); }

  ngOnInit(): void {
    this.categoryApi.all().subscribe((c) => (this.categories = c));
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = Number(idParam);
      this.form.controls.quantity.disable(); // stock is changed only by purchases/invoices/adjustments
      this.api.get(this.id).subscribe((p) => this.form.patchValue(p));
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = formValue<ProductRequest>(this.form);
    this.saving = true;
    const call = this.id ? this.api.update(this.id, payload) : this.api.create(payload);
    call.subscribe({
      next: () => {
        this.toast.success(this.id ? 'Product updated' : 'Product created');
        this.router.navigate(['/products']);
      },
      error: () => (this.saving = false),
    });
  }
}
