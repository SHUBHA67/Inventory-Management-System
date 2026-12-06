import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards/auth.guard';
import { MainLayoutComponent } from './layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent) },

      { path: 'products', loadComponent: () => import('./features/products/product-list.component').then((m) => m.ProductListComponent) },
      { path: 'products/new', loadComponent: () => import('./features/products/product-form.component').then((m) => m.ProductFormComponent) },
      { path: 'products/:id/edit', loadComponent: () => import('./features/products/product-form.component').then((m) => m.ProductFormComponent) },

      { path: 'categories', loadComponent: () => import('./features/categories/category-list.component').then((m) => m.CategoryListComponent) },

      { path: 'suppliers', loadComponent: () => import('./features/suppliers/supplier-list.component').then((m) => m.SupplierListComponent) },
      { path: 'suppliers/new', loadComponent: () => import('./features/suppliers/supplier-form.component').then((m) => m.SupplierFormComponent) },
      { path: 'suppliers/:id/edit', loadComponent: () => import('./features/suppliers/supplier-form.component').then((m) => m.SupplierFormComponent) },
      { path: 'suppliers/:id', loadComponent: () => import('./features/suppliers/supplier-detail.component').then((m) => m.SupplierDetailComponent) },

      { path: 'customers', loadComponent: () => import('./features/customers/customer-list.component').then((m) => m.CustomerListComponent) },
      { path: 'customers/new', loadComponent: () => import('./features/customers/customer-form.component').then((m) => m.CustomerFormComponent) },
      { path: 'customers/:id/edit', loadComponent: () => import('./features/customers/customer-form.component').then((m) => m.CustomerFormComponent) },
      { path: 'customers/:id', loadComponent: () => import('./features/customers/customer-detail.component').then((m) => m.CustomerDetailComponent) },

      { path: 'purchases', loadComponent: () => import('./features/purchases/purchase-list.component').then((m) => m.PurchaseListComponent) },
      { path: 'purchases/new', loadComponent: () => import('./features/purchases/purchase-form.component').then((m) => m.PurchaseFormComponent) },
      { path: 'purchases/:id', loadComponent: () => import('./features/purchases/purchase-detail.component').then((m) => m.PurchaseDetailComponent) },

      { path: 'invoices', loadComponent: () => import('./features/invoices/invoice-list.component').then((m) => m.InvoiceListComponent) },
      { path: 'invoices/new', loadComponent: () => import('./features/invoices/invoice-form.component').then((m) => m.InvoiceFormComponent) },
      { path: 'invoices/:id', loadComponent: () => import('./features/invoices/invoice-detail.component').then((m) => m.InvoiceDetailComponent) },

      { path: 'payments', loadComponent: () => import('./features/payments/payment-list.component').then((m) => m.PaymentListComponent) },
      { path: 'inventory', loadComponent: () => import('./features/inventory/inventory.component').then((m) => m.InventoryComponent) },

      { path: 'reports', canActivate: [adminGuard], loadComponent: () => import('./features/reports/reports.component').then((m) => m.ReportsComponent) },
      { path: 'users', canActivate: [adminGuard], loadComponent: () => import('./features/users/user-list.component').then((m) => m.UserListComponent) },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
