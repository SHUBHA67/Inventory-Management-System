import { Observable } from 'rxjs';
import { PageQuery, PageResponse } from '../core/models/api.models';

/**
 * Base class for list pages: handles paging, sorting and debounced searching.
 * A child class only has to implement fetch() and call load() in ngOnInit().
 */
export abstract class PagedList<T> {
  items: T[] = [];
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;
  loading = false;

  search = '';
  sortField = '';
  sortDir: 'asc' | 'desc' = 'desc';

  private searchTimer?: ReturnType<typeof setTimeout>;

  protected abstract fetch(): Observable<PageResponse<T>>;

  /** page / size / sort as the backend expects them */
  protected get pageQuery(): PageQuery {
    return {
      page: this.page,
      size: this.size,
      sort: this.sortField ? `${this.sortField},${this.sortDir}` : undefined,
    };
  }

  load(): void {
    this.loading = true;
    this.fetch().subscribe({
      next: (res) => {
        this.items = res.content;
        this.totalElements = res.totalElements;
        this.totalPages = res.totalPages;
        this.page = res.page;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  /** Call from (input) on a search box: waits 350 ms after the last keystroke. */
  onSearchInput(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.applyFilters(), 350);
  }

  /** Call when any filter changes: go back to page 1 and reload. */
  applyFilters(): void {
    this.page = 0;
    this.load();
  }

  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }
    this.page = 0;
    this.load();
  }

  sortIcon(field: string): string {
    if (this.sortField !== field) return 'bi bi-arrow-down-up text-muted small';
    return this.sortDir === 'asc' ? 'bi bi-sort-up' : 'bi bi-sort-down';
  }

  onPage(p: number): void {
    this.page = p;
    this.load();
  }

  onSize(s: number): void {
    this.size = s;
    this.page = 0;
    this.load();
  }
}
