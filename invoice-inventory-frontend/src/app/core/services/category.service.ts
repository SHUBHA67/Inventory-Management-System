import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category, CategoryRequest, PageQuery, PageResponse } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/categories`;

  search(q: PageQuery & { search?: string }): Observable<PageResponse<Category>> {
    return this.http.get<PageResponse<Category>>(this.url, { params: toParams(q) });
  }
  all(): Observable<Category[]> { return this.http.get<Category[]>(`${this.url}/all`); }
  create(r: CategoryRequest): Observable<Category> { return this.http.post<Category>(this.url, r); }
  update(id: number, r: CategoryRequest): Observable<Category> { return this.http.put<Category>(`${this.url}/${id}`, r); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
