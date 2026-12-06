import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageQuery, PageResponse, Product, ProductRequest } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/products`;

  search(q: PageQuery & { search?: string; categoryId?: number | null }): Observable<PageResponse<Product>> {
    return this.http.get<PageResponse<Product>>(this.url, { params: toParams(q) });
  }
  all(): Observable<Product[]> { return this.http.get<Product[]>(`${this.url}/all`); }
  get(id: number): Observable<Product> { return this.http.get<Product>(`${this.url}/${id}`); }
  create(r: ProductRequest): Observable<Product> { return this.http.post<Product>(this.url, r); }
  update(id: number, r: ProductRequest): Observable<Product> { return this.http.put<Product>(`${this.url}/${id}`, r); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
