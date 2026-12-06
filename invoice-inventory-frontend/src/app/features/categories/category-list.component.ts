import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Category, CategoryRequest, PageResponse } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { CategoryService } from '../../core/services/category.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { PagedList } from '../../shared/paged-list';
import { formValue, isInvalid } from '../../shared/utils/form.util';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, PaginationComponent],
  template: `
    <h4 class="mb-3">Categories</h4>
    <div class="row g-3">
      <div class="col-lg-4">
        <div class="card"><div class="card-body">
          <h6 class="card-title">{{ editingId ? 'Edit category' : 'Add category' }}</h6>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="mb-3">
              <label class="form-label">Name *</label>
              <input class="form-control" formControlName="name" [class.is-invalid]="invalid('name')">
              <div class="invalid-feedback">Category name is required.</div>
            </div>
            <div class="mb-3">
              <label class="form-label">Description</label>
              <textarea class="form-control" rows="2" formControlName="description"></textarea>
            </div>
            <button class="btn btn-primary me-2" type="submit" [disabled]="saving">{{ editingId ? 'Update' : 'Add' }}</button>
            @if (editingId) { <button class="btn btn-outline-secondary" type="button" (click)="reset()">Cancel</button> }
          </form>
        </div></div>
      </div>

      <div class="col-lg-8">
        <div class="card"><div class="card-body">
          <input class="form-control mb-3" placeholder="Search categories..." [(ngModel)]="search" (input)="onSearchInput()">
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead>
                <tr>
                  <th class="sortable" (click)="sortBy('name')">Name <i [class]="sortIcon('name')"></i></th>
                  <th>Description</th>
                  <th class="text-end">Products</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of items; track c.id) {
                  <tr>
                    <td>{{ c.name }}</td>
                    <td class="text-muted">{{ c.description }}</td>
                    <td class="text-end"><a [routerLink]="['/products']" [queryParams]="{ categoryId: c.id }">{{ c.productCount }}</a></td>
                    <td class="text-end text-nowrap">
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="edit(c)"><i class="bi bi-pencil"></i></button>
                      @if (auth.isAdmin()) {
                        <button class="btn btn-sm btn-outline-danger" (click)="remove(c)"><i class="bi bi-trash"></i></button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="4" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No categories yet.' }}</td></tr>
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
export class CategoryListComponent extends PagedList<Category> implements OnInit {
  private api = inject(CategoryService);
  private fb = inject(FormBuilder);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  editingId: number | null = null;
  saving = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    description: [''],
  });

  constructor() {
    super();
    this.sortField = 'name';
    this.sortDir = 'asc';
  }

  invalid(name: string): boolean { return isInvalid(this.form, name); }

  ngOnInit(): void { this.load(); }

  protected fetch(): Observable<PageResponse<Category>> {
    return this.api.search({ ...this.pageQuery, search: this.search });
  }

  edit(c: Category): void {
    this.editingId = c.id;
    this.form.patchValue({ name: c.name, description: c.description ?? '' });
  }

  reset(): void {
    this.editingId = null;
    this.form.reset({ name: '', description: '' });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const payload = formValue<CategoryRequest>(this.form);
    this.saving = true;
    const call = this.editingId ? this.api.update(this.editingId, payload) : this.api.create(payload);
    call.subscribe({
      next: () => {
        this.toast.success(this.editingId ? 'Category updated' : 'Category added');
        this.saving = false;
        this.reset();
        this.load();
      },
      error: () => (this.saving = false),
    });
  }

  async remove(c: Category): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete category',
      message: `Delete category "${c.name}"? (Only possible when no product uses it.)`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.api.delete(c.id).subscribe(() => {
      this.toast.success('Category deleted');
      this.load();
    });
  }
}
