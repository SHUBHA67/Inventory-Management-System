# Invoice Automation & Inventory Management - Backend

Spring Boot 3.3 | Java 21 | MySQL | Spring Data JPA | Spring Security + JWT | OpenPDF

## 1. Run it
1. Install JDK 21, MySQL 8+, Maven (or open the folder in IntelliJ/STS - they bundle Maven).
2. Edit `src/main/resources/application.properties`: set `spring.datasource.password`.
   (The database `invoice_inventory_db` is created automatically; tables are created by Hibernate.)
3. Run: `mvn spring-boot:run`  (or run `InvoiceInventoryApplication` from the IDE).
4. Test: `GET http://localhost:8080/api/health`
5. Import `docs/postman_collection.json` into Postman, run **Login (admin)** first (token is saved automatically).

Default users (created on first start - change them!):

| Username | Password | Role |
|---|---|---|
| admin | admin123 | ROLE_ADMIN |
| staff | staff123 | ROLE_STAFF |

## 2. Package structure (com.example.ims)
`config` (security, startup data) | `controller` (HTTP only) | `service` + `service.impl` (ALL business rules)
| `repository` (DB access) | `entity` (+ `entity.enums`) | `dto` (request/response shapes) | `mapper` (Entity <-> DTO)
| `exception` (global JSON errors) | `security` (JWT) | `util` (money rounding)

## 3. Roles
| Action | ADMIN | STAFF |
|---|---|---|
| Login, dashboard, view everything except reports | yes | yes |
| Create/edit products, categories, suppliers, customers | yes | yes |
| Create purchases / receive; create, finalize invoices; record payments; PDF | yes | yes |
| DELETE product/category/supplier/customer/draft invoice | yes | no |
| Cancel invoice, cancel purchase, delete payment, stock adjustment | yes | no |
| Reports (`/api/reports/**`), user management (`/api/users`) | yes | no |

## 4. Business rules and where they live
| Rule | Location |
|---|---|
| Stock changes only through one method, always logged in `stock_movements` | `StockServiceImpl.move` |
| Purchase stock added only when RECEIVED, never twice (status check + row lock + ledger check) | `PurchaseServiceImpl.receive` |
| Availability check, no overselling, stock deducted only on finalize | `InvoiceServiceImpl.create / finalizeInvoice` |
| Invoice + items saved in ONE transaction, full rollback on failure | `@Transactional` on `InvoiceServiceImpl` |
| Product name/SKU/price/tax and customer details copied onto the invoice (snapshots) | `InvoiceItem`, `Invoice` |
| Unique invoice number `INV-2026-000123` (from the primary key) | `InvoiceServiceImpl.create` |
| Finalized invoices are never deleted; cancelling restores stock (`CANCEL_RESTORE`) | `InvoiceServiceImpl.cancel / deleteDraft` |
| GST: per-line tax after proportional discount; CGST+SGST (same state) or IGST (`interState=true`) | `InvoiceServiceImpl.calculate` |
| Payments: manual only, PAID / PARTIALLY_PAID / UNPAID, cannot exceed balance | `PaymentServiceImpl` |

Design notes / decisions you may want to know:
- I added `taxRate` (GST %, default 18) to Product, because invoice lines need a tax rate.
- Product `quantity` in the create request is *opening stock* only; later changes go through purchases, invoices or adjustments.
- An invoice with recorded payments cannot be cancelled until the payments are removed.
- Only FINALIZED invoices count as sales in reports/dashboard.
- PDF uses "Rs." because the built-in PDF fonts have no rupee glyph.

## 5. Key endpoints
Auth `POST /api/auth/login`, `GET /api/auth/me` | Users `/api/users` |
Categories `/api/categories` (+`/all`, `/{id}/products`) | Products `/api/products` (+`/all`) |
Suppliers `/api/suppliers` (+`/{id}/purchases`) | Customers `/api/customers` (+`/{id}/invoices`) |
Purchases `/api/purchases` (+`/{id}/receive`, `/{id}/cancel`) |
Inventory `/api/inventory/summary|low-stock|movements|adjustments` |
Invoices `/api/invoices` (`?finalize=true`, `/{id}/finalize`, `/{id}/cancel`, `/{id}/pdf?download=true`) |
Payments `POST|GET /api/invoices/{id}/payments`, `/api/payments` | Dashboard `/api/dashboard` |
Reports `/api/reports/sales?period=DAILY|MONTHLY|YEARLY`, `product-sales`, `purchases`, `low-stock`, `inventory-valuation`, `outstanding-invoices`

Lists accept `?page=0&size=10&sort=field,asc|desc` and return
`{content, page, size, totalElements, totalPages, last}`. Errors return
`{timestamp, status, error, message, path, fieldErrors}`.

## 6. If the build fails
- `openpdf` version not found: change `openpdf.version` in `pom.xml` to `1.3.30` (same `com.lowagie.text` API).
- Lombok errors in IDE: enable annotation processing.
- `Access denied for user`: wrong MySQL password in `application.properties`.
- 401 on every call: send header `Authorization: Bearer <token>`.
- 403: logged in as STAFF on an ADMIN-only action.
