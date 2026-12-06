# Invoice & Inventory Management - Angular Frontend

Angular (standalone components) | TypeScript | Bootstrap 5 + Bootstrap Icons | Chart.js | Reactive Forms

## 1. Run it
Prerequisites: **Node.js 20.19+ (or 22+)** and the **backend running on http://localhost:8080**.

```bash
npm install
npm start          # = ng serve  ->  http://localhost:4200
```
Login: `admin / admin123` (full access) or `staff / staff123` (no reports/users, no delete/cancel).

The API address is in `src/environments/environment.ts` (`apiUrl`). The backend already allows CORS for
`http://localhost:4200`.

## 2. Folder structure (src/app)
```
core/
  models/api.models.ts      TypeScript copies of every backend DTO
  services/                 one HTTP service per backend module + auth, toast, confirm, loading
  guards/auth.guard.ts      authGuard (logged in?), adminGuard (admin only?), guestGuard
  interceptors/             auth (adds JWT), loading (progress bar), error (toast messages)
shared/
  components/               pagination, status-badge, chart (Chart.js), confirm-dialog, toast-container
  pipes/enum-label.pipe.ts  PARTIALLY_PAID -> "Partially Paid"
  paged-list.ts             base class: paging + sorting + debounced search for every table
  utils/                    query-param helper, form helpers, PDF download/print helpers
layout/main-layout.component.ts   sidebar + top bar
features/  auth | dashboard | products | categories | suppliers | customers | purchases
           | invoices | payments | inventory | reports | users
app.routes.ts   lazy-loaded routes + guards      app.config.ts   providers + interceptors
```

## 3. How frontend and backend talk (the big picture)
```
Component  ->  Service (HttpClient)  ->  Interceptors  ->  HTTP  ->  Spring Boot controller
   ^                                      auth: adds "Authorization: Bearer <JWT>"
   |                                      loading: shows the top progress bar
   +-- Observable result                  error: turns failures into toast messages
```
1. `LoginComponent` -> `AuthService.login()` -> `POST /api/auth/login` -> token stored in localStorage.
2. `authInterceptor` attaches the token to every later request; `authGuard` protects the routes.
3. A 401 (expired token) logs you out; a 400/409 shows the backend's message (e.g. "Insufficient stock ...").
4. Lists call `GET /api/xyz?page=0&size=10&sort=name,asc&search=...` and render the `{content, totalElements, ...}` reply.
5. PDFs are fetched as a Blob (the endpoint needs the JWT header) and then downloaded or printed.

## 4. Screens and the endpoints they use
| Screen | Route | Backend |
|---|---|---|
| Dashboard (cards, charts, low stock, recent invoices) | /dashboard | GET /api/dashboard |
| Products list / form | /products, /products/new, /products/:id/edit | /api/products, /api/categories/all |
| Categories (inline form) | /categories | /api/categories |
| Suppliers + detail (purchase history) | /suppliers... | /api/suppliers, /api/suppliers/:id/purchases |
| Customers + detail (invoices) | /customers... | /api/customers, /api/customers/:id/invoices |
| Purchases, new purchase, receive/cancel | /purchases... | /api/purchases, /:id/receive, /:id/cancel |
| Invoices, new invoice (live GST preview), finalize/cancel, PDF, print | /invoices... | /api/invoices, /:id/finalize, /:id/cancel, /:id/pdf |
| Manual payments (on invoice page) + all payments | /invoices/:id, /payments | /api/invoices/:id/payments, /api/payments |
| Inventory: summary, movements, low stock, adjustments | /inventory | /api/inventory/... |
| Reports + Chart.js (admin) | /reports | /api/reports/... |
| Users (admin) | /users | /api/users |

## 5. Things worth knowing
- **Role-based UI**: `auth.isAdmin()` hides Delete / Cancel / Reports / Users for staff (the backend enforces it too).
- **Invoice form**: totals shown while typing are an *estimate* using the same formula as the server
  (discount shared proportionally, GST per line, CGST+SGST or IGST). The server's numbers are final.
  "Save & finalize" calls `POST /api/invoices?finalize=true` (one transaction, stock deducted).
- **Charts**: pass `labels`/`datasets` from component fields, never inline literals in the template, or the chart redraws constantly.
- **No payment gateway**: payments are just a form that records amount, method and notes.
- Templates are inline (inside each `.ts` file) to keep the file count manageable; move them to `.html` files if you prefer.
- `strictTemplates` is switched off in `tsconfig.json` to keep templates beginner-friendly; TypeScript `strict` is on.

## 6. Troubleshooting
| Problem | Fix |
|---|---|
| "Cannot reach the server" toast | Start the Spring Boot backend; check `apiUrl` |
| CORS error in console | Backend `app.cors.allowed-origins` must include the URL you open (default http://localhost:4200) |
| Redirected to login all the time | Token expired (24 h) - log in again |
| `npm install` peer-dependency errors | Use Node 20.19+; keep all `@angular/*` packages on the same major version |
| Chart is blank | Check the browser console; make sure `npm install` fetched `chart.js` |
