import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageQuery, PageResponse, Purchase, PurchaseRequest, PurchaseStatus } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/purchases`;

  search(q: PageQuery & { search?: string; supplierId?: number | null; status?: PurchaseStatus | '' }): Observable<PageResponse<Purchase>> {
    return this.http.get<PageResponse<Purchase>>(this.url, { params: toParams(q) });
  }
  get(id: number): Observable<Purchase> { return this.http.get<Purchase>(`${this.url}/${id}`); }
  create(r: PurchaseRequest): Observable<Purchase> { return this.http.post<Purchase>(this.url, r); }
  receive(id: number): Observable<Purchase> { return this.http.post<Purchase>(`${this.url}/${id}/receive`, {}); }
  cancel(id: number): Observable<Purchase> { return this.http.post<Purchase>(`${this.url}/${id}/cancel`, {}); }
}
