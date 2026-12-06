import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageQuery, PageResponse, Payment, PaymentRequest } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private http = inject(HttpClient);
  private base = environment.apiUrl;

  record(invoiceId: number, r: PaymentRequest): Observable<Payment> {
    return this.http.post<Payment>(`${this.base}/invoices/${invoiceId}/payments`, r);
  }
  byInvoice(invoiceId: number): Observable<Payment[]> {
    return this.http.get<Payment[]>(`${this.base}/invoices/${invoiceId}/payments`);
  }
  all(q: PageQuery): Observable<PageResponse<Payment>> {
    return this.http.get<PageResponse<Payment>>(`${this.base}/payments`, { params: toParams(q) });
  }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.base}/payments/${id}`); }
}
