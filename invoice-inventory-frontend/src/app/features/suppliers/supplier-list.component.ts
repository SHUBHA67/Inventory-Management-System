import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PageResponse, Supplier } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { SupplierService } from '../../core/services/supplier.service';
import { ToastService } from '../../core/services/toast.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-supplier-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PaginationComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">Suppliers</h4>
      <a routerLink="/suppliers/new" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Add supplier</a>
    </div>
    <div class="card"><div class="card-body">
      <input class="form-control mb-3" placeholder="Search by name, phone or email..." [(ngModel)]="search" (input)="onSearchInput()">
      <div class="table-responsive">
        <table class="table table-hover mb-0">
          <thead>
            <tr>
              <th class="sortable" (click)="sortBy('name')">Name <i [class]="sortIcon('name')"></i></th>
              <th>Phone</th><th>Email</th><th>GST number</th>
              <th class="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (s of items; track s.id) {
              <tr>
                <td><a [routerLink]="['/suppliers', s.id]">{{ s.name }}</a></td>
                <td>{{ s.phone }}</td>
                <td>{{ s.email }}</td>
                <td>{{ s.gstNumber }}</td>
                <td class="text-end text-nowrap">
                  <a class="btn btn-sm btn-outline-secondary me-1" [routerLink]="['/suppliers', s.id]" title="Details"><i class="bi bi-eye"></i></a>
                  <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/suppliers', s.id, 'edit']" title="Edit"><i class="bi bi-pencil"></i></a>
                  @if (auth.isAdmin()) {
                    <button class="btn btn-sm btn-outline-danger" (click)="remove(s)" title="Delete"><i class="bi bi-trash"></i></button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No suppliers found.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class SupplierListComponent extends PagedList<Supplier> implements OnInit {
  private api = inject(SupplierService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  constructor() {
    super();
    this.sortField = 'name';
    this.sortDir = 'asc';
  }

  ngOnInit(): void { this.load(); }

  protected fetch(): Observable<PageResponse<Supplier>> {
    return this.api.search({ ...this.pageQuery, search: this.search });
  }

  async remove(s: Supplier): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete supplier',
      message: `Delete "${s.name}"? Suppliers that have purchases cannot be deleted.`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.api.delete(s.id).subscribe(() => {
      this.toast.success('Supplier deleted');
      this.load();
    });
  }
}
