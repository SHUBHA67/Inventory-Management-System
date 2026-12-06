import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { PageResponse, Customer } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { CustomerService } from '../../core/services/customer.service';
import { ToastService } from '../../core/services/toast.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { PagedList } from '../../shared/paged-list';

@Component({
  selector: 'app-customer-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PaginationComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4 class="mb-0">Customers</h4>
      <a routerLink="/customers/new" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Add customer</a>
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
                <td><a [routerLink]="['/customers', s.id]">{{ s.name }}</a></td>
                <td>{{ s.phone }}</td>
                <td>{{ s.email }}</td>
                <td>{{ s.gstNumber }}</td>
                <td class="text-end text-nowrap">
                  <a class="btn btn-sm btn-outline-secondary me-1" [routerLink]="['/customers', s.id]" title="Details"><i class="bi bi-eye"></i></a>
                  <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/customers', s.id, 'edit']" title="Edit"><i class="bi bi-pencil"></i></a>
                  @if (auth.isAdmin()) {
                    <button class="btn btn-sm btn-outline-danger" (click)="remove(s)" title="Delete"><i class="bi bi-trash"></i></button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="text-center text-muted py-4">{{ loading ? 'Loading...' : 'No customers found.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="page" [size]="size" [totalElements]="totalElements" [totalPages]="totalPages"
                      (pageChange)="onPage($event)" (sizeChange)="onSize($event)" />
    </div></div>
  `,
})
export class CustomerListComponent extends PagedList<Customer> implements OnInit {
  private api = inject(CustomerService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  auth = inject(AuthService);

  constructor() {
    super();
    this.sortField = 'name';
    this.sortDir = 'asc';
  }

  ngOnInit(): void { this.load(); }

  protected fetch(): Observable<PageResponse<Customer>> {
    return this.api.search({ ...this.pageQuery, search: this.search });
  }

  async remove(s: Customer): Promise<void> {
    const ok = await this.confirm.confirm({
      title: 'Delete customer',
      message: `Delete "${s.name}"? Customers that have invoices cannot be deleted.`,
      confirmText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    this.api.delete(s.id).subscribe(() => {
      this.toast.success('Customer deleted');
      this.load();
    });
  }
}
