import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Invoice, InvoiceRequest, InvoiceStatus, PageQuery, PageResponse, PaymentStatus } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

export type InvoiceQuery = PageQuery & {
  search?: string;
  customerId?: number | null;
  status?: InvoiceStatus | '';
  paymentStatus?: PaymentStatus | '';
  from?: string;
  to?: string;
};

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/invoices`;

  search(q: InvoiceQuery): Observable<PageResponse<Invoice>> {
    return this.http.get<PageResponse<Invoice>>(this.url, { params: toParams(q) });
  }
  get(id: number): Observable<Invoice> { return this.http.get<Invoice>(`${this.url}/${id}`); }

  /** finalizeNow=true creates the invoice AND deducts stock in one transaction. */
  create(r: InvoiceRequest, finalizeNow: boolean): Observable<Invoice> {
    return this.http.post<Invoice>(this.url, r, { params: { finalize: finalizeNow } });
  }
  finalize(id: number): Observable<Invoice> { return this.http.post<Invoice>(`${this.url}/${id}/finalize`, {}); }
  cancel(id: number, reason: string): Observable<Invoice> { return this.http.post<Invoice>(`${this.url}/${id}/cancel`, { reason }); }
  deleteDraft(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }

  /** The PDF endpoint needs the JWT header, so we fetch it as a Blob (a plain link would be rejected). */
  pdf(id: number, download: boolean): Observable<Blob> {
    return this.http.get(`${this.url}/${id}/pdf`, { params: { download }, responseType: 'blob' });
  }
}
