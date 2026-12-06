import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [FormsModule],
  template: `
    @if (totalElements > 0) {
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
        <div class="small text-muted">Showing {{ from }}–{{ to }} of {{ totalElements }}</div>
        <nav>
          <ul class="pagination pagination-sm mb-0">
            <li class="page-item" [class.disabled]="page === 0">
              <button class="page-link" (click)="go(page - 1)">&laquo;</button>
            </li>
            @for (p of pages; track p) {
              <li class="page-item" [class.active]="p === page">
                <button class="page-link" (click)="go(p)">{{ p + 1 }}</button>
              </li>
            }
            <li class="page-item" [class.disabled]="page >= totalPages - 1">
              <button class="page-link" (click)="go(page + 1)">&raquo;</button>
            </li>
          </ul>
        </nav>
        <select class="form-select form-select-sm w-auto" [ngModel]="size" (ngModelChange)="sizeChange.emit($event)">
          @for (s of sizes; track s) {
            <option [ngValue]="s">{{ s }} / page</option>
          }
        </select>
      </div>
    }
  `,
})
export class PaginationComponent {
  @Input() page = 0;
  @Input() size = 10;
  @Input() totalElements = 0;
  @Input() totalPages = 0;
  @Output() pageChange = new EventEmitter<number>();
  @Output() sizeChange = new EventEmitter<number>();

  sizes = [5, 10, 20, 50];

  get from(): number { return this.page * this.size + 1; }
  get to(): number { return Math.min((this.page + 1) * this.size, this.totalElements); }

  /** Shows at most 5 page buttons around the current page. */
  get pages(): number[] {
    const start = Math.max(0, Math.min(this.page - 2, this.totalPages - 5));
    const end = Math.min(this.totalPages, start + 5);
    const list: number[] = [];
    for (let i = start; i < end; i++) list.push(i);
    return list;
  }

  go(p: number): void {
    if (p >= 0 && p < this.totalPages && p !== this.page) this.pageChange.emit(p);
  }
}
