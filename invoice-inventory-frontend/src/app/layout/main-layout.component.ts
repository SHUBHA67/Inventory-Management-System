import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { LoadingService } from '../core/services/loading.service';
import { EnumLabelPipe } from '../shared/pipes/enum-label.pipe';

interface NavItem { label: string; icon: string; link: string; adminOnly?: boolean; }

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, EnumLabelPipe],
  template: `
    @if (loading.active()) { <div class="loading-bar"></div> }

    <div class="app-shell">
      <aside class="sidebar" [class.open]="menuOpen">
        <div class="brand"><i class="bi bi-receipt-cutoff me-2"></i>Invoice &amp; Inventory</div>
        <ul class="nav flex-column mt-2">
          @for (item of visibleItems; track item.link) {
            <li class="nav-item">
              <a class="nav-link" [routerLink]="item.link" routerLinkActive="active" (click)="menuOpen = false">
                <i [class]="'bi ' + item.icon"></i>{{ item.label }}
              </a>
            </li>
          }
        </ul>
      </aside>

      <div class="content-wrap">
        <header class="topbar d-flex align-items-center justify-content-between">
          <button class="btn btn-outline-secondary btn-sm d-lg-none" (click)="menuOpen = !menuOpen">
            <i class="bi bi-list"></i>
          </button>
          <span class="d-none d-lg-inline"></span>
          <div class="d-flex align-items-center gap-3">
            <div class="text-end lh-1">
              <div class="fw-semibold">{{ auth.user()?.fullName }}</div>
              <small class="text-muted">{{ auth.user()?.role | enumLabel }}</small>
            </div>
            <button class="btn btn-outline-danger btn-sm" (click)="auth.logout()">
              <i class="bi bi-box-arrow-right me-1"></i>Logout
            </button>
          </div>
        </header>
        <main class="main"><router-outlet /></main>
      </div>
    </div>
  `,
})
export class MainLayoutComponent {
  auth = inject(AuthService);
  loading = inject(LoadingService);
  menuOpen = false;

  private items: NavItem[] = [
    { label: 'Dashboard', icon: 'bi-speedometer2', link: '/dashboard' },
    { label: 'Products', icon: 'bi-box-seam', link: '/products' },
    { label: 'Categories', icon: 'bi-tags', link: '/categories' },
    { label: 'Suppliers', icon: 'bi-truck', link: '/suppliers' },
    { label: 'Purchases', icon: 'bi-cart-plus', link: '/purchases' },
    { label: 'Customers', icon: 'bi-people', link: '/customers' },
    { label: 'Invoices', icon: 'bi-receipt', link: '/invoices' },
    { label: 'Payments', icon: 'bi-cash-coin', link: '/payments' },
    { label: 'Inventory', icon: 'bi-clipboard-data', link: '/inventory' },
    { label: 'Reports', icon: 'bi-bar-chart-line', link: '/reports', adminOnly: true },
    { label: 'Users', icon: 'bi-person-gear', link: '/users', adminOnly: true },
  ];

  get visibleItems(): NavItem[] {
    return this.items.filter((i) => !i.adminOnly || this.auth.isAdmin());
  }
}
