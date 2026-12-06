import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { isInvalid } from '../../shared/utils/form.util';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center" style="background:#1f2937">
      <div class="card p-4" style="width:380px; max-width:92%">
        <div class="text-center mb-4">
          <i class="bi bi-receipt-cutoff text-primary" style="font-size:2.5rem"></i>
          <h4 class="mt-2 mb-0">Invoice &amp; Inventory</h4>
          <small class="text-muted">Sign in to continue</small>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="mb-3">
            <label class="form-label">Username</label>
            <input class="form-control" formControlName="username" autocomplete="username"
                   [class.is-invalid]="invalid('username')">
            <div class="invalid-feedback">Username is required.</div>
          </div>
          <div class="mb-3">
            <label class="form-label">Password</label>
            <input type="password" class="form-control" formControlName="password" autocomplete="current-password"
                   [class.is-invalid]="invalid('password')">
            <div class="invalid-feedback">Password is required.</div>
          </div>
          <button class="btn btn-primary w-100" type="submit" [disabled]="submitting">
            @if (submitting) { <span class="spinner-border spinner-border-sm me-2"></span> }
            Login
          </button>
        </form>
        <div class="text-muted small mt-3 text-center">Demo: admin / admin123 &nbsp;|&nbsp; staff / staff123</div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  submitting = false;
  form = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  invalid(name: string): boolean { return isInvalid(this.form, name); }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting = true;
    const { username, password } = this.form.getRawValue();
    this.auth.login({ username: username!, password: password! }).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => (this.submitting = false), // the error toast is shown by errorInterceptor
    });
  }
}
