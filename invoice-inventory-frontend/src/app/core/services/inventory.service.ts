import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdjustmentRequest, InventorySummary, MovementType, PageQuery, PageResponse, Product, StockMovement,
} from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/inventory`;

  summary(): Observable<InventorySummary> { return this.http.get<InventorySummary>(`${this.url}/summary`); }
  lowStock(q: PageQuery): Observable<PageResponse<Product>> {
    return this.http.get<PageResponse<Product>>(`${this.url}/low-stock`, { params: toParams(q) });
  }
  movements(q: PageQuery & { productId?: number | null; type?: MovementType | ''; from?: string; to?: string }): Observable<PageResponse<StockMovement>> {
    return this.http.get<PageResponse<StockMovement>>(`${this.url}/movements`, { params: toParams(q) });
  }
  adjust(r: AdjustmentRequest): Observable<StockMovement> {
    return this.http.post<StockMovement>(`${this.url}/adjustments`, r);
  }
}
