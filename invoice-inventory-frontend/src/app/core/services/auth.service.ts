import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse, RoleName } from '../models/api.models';

interface Session {
  token: string;
  username: string;
  fullName: string;
  role: RoleName;
  expiresAt: number; // epoch millis
}

const STORAGE_KEY = 'ims_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private session = signal<Session | null>(this.restore());

  readonly user = computed(() => this.session());

  get token(): string | null {
    return this.session()?.token ?? null;
  }

  isLoggedIn(): boolean {
    const s = this.session();
    return !!s && s.expiresAt > Date.now();
  }

  isAdmin(): boolean {
    return this.isLoggedIn() && this.session()?.role === 'ROLE_ADMIN';
  }

  login(req: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, req).pipe(
      tap((res) => {
        const s: Session = {
          token: res.token,
          username: res.username,
          fullName: res.fullName,
          role: res.role,
          expiresAt: Date.now() + res.expiresInMs,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
        this.session.set(s);
      })
    );
  }

  /** JWT is stateless, so logging out simply forgets the token. */
  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.router.navigate(['/login']);
  }

  private restore(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw) as Session;
      return s.expiresAt > Date.now() ? s : null;
    } catch {
      return null;
    }
  }
}
