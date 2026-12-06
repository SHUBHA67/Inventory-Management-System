import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  OutstandingRow, Product, ProductSalesRow, PurchaseRow, ReportPeriod, SalesRow, ValuationReport,
} from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/reports`;

  sales(period: ReportPeriod, from?: string, to?: string): Observable<SalesRow[]> {
    return this.http.get<SalesRow[]>(`${this.url}/sales`, { params: toParams({ period, from, to }) });
  }
  productSales(from?: string, to?: string): Observable<ProductSalesRow[]> {
    return this.http.get<ProductSalesRow[]>(`${this.url}/product-sales`, { params: toParams({ from, to }) });
  }
  purchases(from?: string, to?: string): Observable<PurchaseRow[]> {
    return this.http.get<PurchaseRow[]>(`${this.url}/purchases`, { params: toParams({ from, to }) });
  }
  lowStock(): Observable<Product[]> { return this.http.get<Product[]>(`${this.url}/low-stock`); }
  valuation(): Observable<ValuationReport> { return this.http.get<ValuationReport>(`${this.url}/inventory-valuation`); }
  outstanding(): Observable<OutstandingRow[]> { return this.http.get<OutstandingRow[]>(`${this.url}/outstanding-invoices`); }
}
