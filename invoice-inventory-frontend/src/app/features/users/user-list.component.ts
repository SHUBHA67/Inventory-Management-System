import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { PageResponse, User, UserRequest } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { UserService } from '../../core/services/user.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { EnumLabelPipe } from '../../shared/pipes/enum-label.pipe';
import { PagedList } from '../../shared/paged-list';
import { formValue, isInvalid } from '../../shared/utils/form.util';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, PaginationComponent, EnumLabelPipe],
  template: `
    <h4 class="mb-3">Users</h4>
    <div class="row g-3">
      <div class="col-lg-4">
        <div class="card"><div class="card-body">
          <h6 class="card-title">Add user</h6>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="mb-2">
              <label class="form-label">Username *</label>
              <input class="form-control" formControlName="username" [class.is-invalid]="invalid('username')">
              <div class="invalid-feedback">3–50 characters.</div>
            </div>
            <div class="mb-2">
              <label class="form-label">Password *</label>
              <input type="password" class="form-control" formControlName="password" autocomplete="new-password" [class.is-invalid]="invalid('password')">
              <div class="invalid-feedback">At least 6 characters.</div>
            </div>
            <div class="mb-2">
              <label class="form-label">Full name *</label>
              <input class="form-control" formControlName="fullName" [class.is-invalid]="invalid('fullName')">
              <div class="invalid-feedback">Full name is required.</div>
            </div>
            <div class="mb-2">
              <label class="form-label">Email</label>
              <input type="email" class="form-control" formControlName="email" [class.is-invalid]="invalid('email')">
              <div class="invalid-feedback">Enter a valid email.</div>
            </div>
            <div class="mb-3">
              <label class="form-label">Role *</label>
              <select class="form-select" formControlName="role">
                <option value="ROLE_STAFF">Staff</option>
                <option value="ROLE_ADMIN">Admin</option>
              </select>
            </div>
            <button class="btn btn-primary" type="submit" [disabled]="saving">Create user</button>
          </form>
        </div></div>
      </div>

      <div class="col-lg-8">
        <div class="card"><div class="card-body">
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead><tr><th>Username</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
              <tbody>
                @for (u of items; track u.id) {
                  <tr>
                    <td>{{ u.username }}</td>
                    <td>{{ u.fullName }}</td>
                    <td>{{ u.email }}</td>
                    <td><span [class]="'badge ' + (u.role === 'ROLE_ADMIN' ? 'text-bg-primary' : 'text-bg-secondary')">{{ u.role | enumLabel }}</span></td>
                    <td><span [class]="'badge ' + (u.enabled ? 'text-bg-success' : 'text-bg-danger')">{{ u.enabled ? 'Active' : 'Disabled' }}</span></td>
                    <td class="text-end">
                      @if (u.username !== auth.user()?.username) {
                        <button class="btn btn-sm" [class]="'btn btn-sm ' + (u.enabled ? 'btn-outline-danger' : 'btn-outline-success')" (click)="toggle(u)">
                          {{ u.enabled ? 'Disable' : 'Enable' }}
                        </button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No users.' }}</td></tr>
                }
              </tbody>
            </table>
          </div>
          <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                          (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
        </div></div>
      </div>
    </div>
  `,
})
export class UserListComponent extends PagedList<User> implements OnInit {
  private api = inject(UserService);
  private fb = inject(FormBuilder);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  saving = false;

  form = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    fullName: ['', Validators.required],
    email: ['', Validators.email],
    role: ['ROLE_STAFF', Validators.required],
  });

  constructor() {
    super();
    this.sortField = 'id';
    this.sortDir = 'asc';
  }

  invalid(name: string): boolean { return isInvalid(this.form, name); }

  ngOnInit(): void { this.load(); }

  protected fetch(): Observable<PageResponse<User>> {
    return this.api.list(this.pageQuery);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = formValue<UserRequest>(this.form);
    this.saving = true;
    this.api.create(payload).subscribe({
      next: () => {
        this.saving = false;
        this.toast.success('User created');
        this.form.reset({ username: '', password: '', fullName: '', email: '', role: 'ROLE_STAFF' });
        this.load();
      },
      error: () => (this.saving = false),
    });
  }

  async toggle(u: User): Promise<void> {
    const ok = await this.confirm.confirm({
      title: u.enabled ? 'Disable user' : 'Enable user',
      message: `${u.enabled ? 'Disable' : 'Enable'} the account "${u.username}"?`,
      confirmText: u.enabled ? 'Disable' : 'Enable',
      danger: u.enabled,
    });
    if (!ok) return;
    this.api.setEnabled(u.id, !u.enabled).subscribe(() => {
      this.toast.success('User updated');
      this.load();
    });
  }
}
