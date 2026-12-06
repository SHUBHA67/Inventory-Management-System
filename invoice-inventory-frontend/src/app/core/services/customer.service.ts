import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Customer, Invoice, PageQuery, PageResponse, PartyRequest } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class CustomerService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/customers`;

  search(q: PageQuery & { search?: string }): Observable<PageResponse<Customer>> {
    return this.http.get<PageResponse<Customer>>(this.url, { params: toParams(q) });
  }
  all(): Observable<Customer[]> { return this.http.get<Customer[]>(`${this.url}/all`); }
  get(id: number): Observable<Customer> { return this.http.get<Customer>(`${this.url}/${id}`); }
  create(r: PartyRequest): Observable<Customer> { return this.http.post<Customer>(this.url, r); }
  update(id: number, r: PartyRequest): Observable<Customer> { return this.http.put<Customer>(`${this.url}/${id}`, r); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
  invoices(id: number, q: PageQuery): Observable<PageResponse<Invoice>> {
    return this.http.get<PageResponse<Invoice>>(`${this.url}/${id}/invoices`, { params: toParams(q) });
  }
}
