import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageQuery, PageResponse, User, UserRequest } from '../models/api.models';
import { toParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/users`;

  list(q: PageQuery): Observable<PageResponse<User>> {
    return this.http.get<PageResponse<User>>(this.url, { params: toParams(q) });
  }
  create(r: UserRequest): Observable<User> { return this.http.post<User>(this.url, r); }
  setEnabled(id: number, value: boolean): Observable<User> {
    return this.http.patch<User>(`${this.url}/${id}/enabled`, {}, { params: { value } });
  }
}
