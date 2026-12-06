import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageQuery, PageResponse, PartyRequest, Purchase, Supplier } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class SupplierService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/suppliers`;

  search(q: PageQuery & { search?: string }): Observable<PageResponse<Supplier>> {
    return this.http.get<PageResponse<Supplier>>(this.url, { params: toParams(q) });
  }
  all(): Observable<Supplier[]> { return this.http.get<Supplier[]>(`${this.url}/all`); }
  get(id: number): Observable<Supplier> { return this.http.get<Supplier>(`${this.url}/${id}`); }
  create(r: PartyRequest): Observable<Supplier> { return this.http.post<Supplier>(this.url, r); }
  update(id: number, r: PartyRequest): Observable<Supplier> { return this.http.put<Supplier>(`${this.url}/${id}`, r); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
  purchases(id: number, q: PageQuery): Observable<PageResponse<Purchase>> {
    return this.http.get<PageResponse<Purchase>>(`${this.url}/${id}/purchases`, { params: toParams(q) });
  }
}
