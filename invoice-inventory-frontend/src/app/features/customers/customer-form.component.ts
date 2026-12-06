import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PartyRequest } from '../../core/models/api.models';
import { CustomerService } from '../../core/services/customer.service';
import { ToastService } from '../../core/services/toast.service';
import { formValue, isInvalid } from '../../shared/utils/form.util';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">{{ id ? 'Edit customer' : 'New customer' }}</h4>
      <a routerLink="/customers" class="btn btn-outline-secondary btn-sm"><i class="bi bi-arrow-left me-1"></i>Back</a>
    </div>
    <div class="card"><div class="card-body">
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="row g-3">
          <div class="col-md-6">
            <label class="form-label">Name *</label>
            <input class="form-control" formControlName="name" [class.is-invalid]="invalid('name')">
            <div class="invalid-feedback">Name is required.</div>
          </div>
          <div class="col-md-3">
            <label class="form-label">Phone</label>
            <input class="form-control" formControlName="phone" [class.is-invalid]="invalid('phone')">
            <div class="invalid-feedback">Enter 7–15 digits.</div>
          </div>
          <div class="col-md-3">
            <label class="form-label">Email</label>
            <input type="email" class="form-control" formControlName="email" [class.is-invalid]="invalid('email')">
            <div class="invalid-feedback">Enter a valid email.</div>
          </div>
          <div class="col-md-8">
            <label class="form-label">Address</label>
            <input class="form-control" formControlName="address">
          </div>
          <div class="col-md-4">
            <label class="form-label">GST number</label>
            <input class="form-control text-uppercase" formControlName="gstNumber" [class.is-invalid]="invalid('gstNumber')" placeholder="27ABCDE1234F1Z5">
            <div class="invalid-feedback">Invalid GSTIN format.</div>
          </div>
        </div>
        <div class="mt-4">
          <button class="btn btn-primary me-2" type="submit" [disabled]="saving">
            @if (saving) { <span class="spinner-border spinner-border-sm me-1"></span> }
            {{ id ? 'Update' : 'Create' }}
          </button>
          <a routerLink="/customers" class="btn btn-outline-secondary">Cancel</a>
        </div>
      </form>
    </div></div>
  `,
})
export class CustomerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(CustomerService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  id: number | null = null;
  saving = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    phone: ['', Validators.pattern(/^$|^[0-9+\-\s]{7,15}$/)],
    email: ['', Validators.email],
    address: [''],
    gstNumber: ['', Validators.pattern(/^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i)],
  });

  invalid(name: string): boolean { return isInvalid(this.form, name); }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = Number(idParam);
      this.api.get(this.id).subscribe((s) =>
        this.form.patchValue({
          name: s.name, phone: s.phone ?? '', email: s.email ?? '', address: s.address ?? '', gstNumber: s.gstNumber ?? '',
        })
      );
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = formValue<PartyRequest>(this.form);
    const payload: PartyRequest = { ...v, gstNumber: (v.gstNumber ?? '').trim().toUpperCase() };
    this.saving = true;
    const call = this.id ? this.api.update(this.id, payload) : this.api.create(payload);
    call.subscribe({
      next: () => {
        this.toast.success(this.id ? 'Customer updated' : 'Customer created');
        this.router.navigate(['/customers']);
      },
      error: () => (this.saving = false),
    });
  }
}
