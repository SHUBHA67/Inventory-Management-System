// TypeScript mirrors of the backend DTOs. Keep these in sync with the Spring Boot API.

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface PageQuery {
  page: number;
  size: number;
  sort?: string; // e.g. "name,asc"
}

export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
}

// ---------- enums (as string unions) ----------
export type RoleName = 'ROLE_ADMIN' | 'ROLE_STAFF';
export type PurchaseStatus = 'PENDING' | 'RECEIVED' | 'CANCELLED';
export type InvoiceStatus = 'DRAFT' | 'FINALIZED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
export type PaymentMethod = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CARD';
export type MovementType = 'PURCHASE_IN' | 'SALE_OUT' | 'CANCEL_RESTORE' | 'ADJUSTMENT_IN' | 'ADJUSTMENT_OUT';
export type ReferenceType = 'PURCHASE' | 'INVOICE' | 'ADJUSTMENT';
export type ReportPeriod = 'DAILY' | 'MONTHLY' | 'YEARLY';
export type AdjustmentType = 'INCREASE' | 'DECREASE';

export const PURCHASE_STATUSES: PurchaseStatus[] = ['PENDING', 'RECEIVED', 'CANCELLED'];
export const INVOICE_STATUSES: InvoiceStatus[] = ['DRAFT', 'FINALIZED', 'CANCELLED'];
export const PAYMENT_STATUSES: PaymentStatus[] = ['UNPAID', 'PARTIALLY_PAID', 'PAID'];
export const PAYMENT_METHODS: PaymentMethod[] = ['CASH', 'UPI', 'BANK_TRANSFER', 'CARD'];
export const MOVEMENT_TYPES: MovementType[] = ['PURCHASE_IN', 'SALE_OUT', 'CANCEL_RESTORE', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT'];

// ---------- auth / users ----------
export interface LoginRequest { username: string; password: string; }
export interface LoginResponse {
  token: string;
  tokenType: string;
  username: string;
  fullName: string;
  role: RoleName;
  expiresInMs: number;
}
export interface User { id: number; username: string; fullName: string; email?: string; role: RoleName; enabled: boolean; }
export interface UserRequest { username: string; password: string; fullName: string; email?: string; role: RoleName; }

// ---------- categories / products ----------
export interface Category { id: number; name: string; description?: string; productCount: number; }
export interface CategoryRequest { name: string; description?: string; }

export interface Product {
  id: number;
  name: string;
  sku: string;
  description?: string;
  categoryId: number;
  categoryName: string;
  purchasePrice: number;
  sellingPrice: number;
  taxRate: number;
  quantity: number;
  minimumStock: number;
  lowStock: boolean;
  createdAt: string;
  updatedAt?: string;
}
export interface ProductRequest {
  name: string;
  sku: string;
  description?: string;
  categoryId: number;
  purchasePrice: number;
  sellingPrice: number;
  taxRate?: number;
  quantity?: number;
  minimumStock?: number;
}

// ---------- suppliers / customers (identical shape) ----------
export interface Party {
  id: number;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  gstNumber?: string;
  createdAt: string;
}
export interface PartyRequest { name: string; phone?: string; email?: string; address?: string; gstNumber?: string; }
export type Supplier = Party;
export type Customer = Party;

// ---------- inventory ----------
export interface InventorySummary {
  totalProducts: number;
  totalUnits: number;
  inventoryValue: number;
  retailValue: number;
  lowStockCount: number;
  outOfStockCount: number;
}
export interface StockMovement {
  id: number;
  productId: number;
  productName: string;
  sku: string;
  movementType: MovementType;
  quantityChange: number;
  balanceAfter: number;
  referenceType: ReferenceType;
  referenceId?: number;
  reason?: string;
  createdBy?: string;
  createdAt: string;
}
export interface AdjustmentRequest { productId: number; type: AdjustmentType; quantity: number; reason: string; }

// ---------- purchases ----------
export interface PurchaseItemRequest { productId: number; quantity: number; unitPrice: number; taxRate?: number; }
export interface PurchaseRequest { supplierId: number; purchaseDate?: string; notes?: string; items: PurchaseItemRequest[]; }
export interface PurchaseItem {
  id: number; productId: number; productName: string; quantity: number;
  unitPrice: number; taxRate: number; taxAmount: number; totalAmount: number;
}
export interface Purchase {
  id: number;
  purchaseNumber: string;
  supplierId: number;
  supplierName: string;
  purchaseDate: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  status: PurchaseStatus;
  receivedAt?: string;
  notes?: string;
  items: PurchaseItem[];
  createdAt: string;
}

// ---------- invoices ----------
export interface InvoiceItemRequest { productId: number; quantity: number; }
export interface InvoiceRequest {
  customerId: number;
  invoiceDate?: string;
  discount?: number;
  interState: boolean;
  notes?: string;
  items: InvoiceItemRequest[];
}
export interface InvoiceItem {
  id: number; productId: number; productName: string; sku: string; quantity: number;
  unitPrice: number; taxRate: number; discountAmount: number; taxAmount: number; totalAmount: number;
}
export interface Invoice {
  id: number;
  invoiceNumber: string;
  customerId: number;
  customerName: string;
  customerAddress?: string;
  customerGstNumber?: string;
  invoiceDate: string;
  subtotal: number;
  discount: number;
  taxAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  grandTotal: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: PaymentStatus;
  invoiceStatus: InvoiceStatus;
  interState: boolean;
  notes?: string;
  cancelReason?: string;
  finalizedAt?: string;
  cancelledAt?: string;
  items: InvoiceItem[];
  createdAt: string;
}

// ---------- payments ----------
export interface PaymentRequest { amount: number; paymentDate?: string; paymentMethod: PaymentMethod; notes?: string; }
export interface Payment {
  id: number;
  invoiceId: number;
  invoiceNumber: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  notes?: string;
  createdBy?: string;
  createdAt: string;
}

// ---------- reports / dashboard ----------
export interface SalesRow {
  period: string; invoiceCount: number; subtotal: number; discount: number; taxAmount: number; totalSales: number;
}
export interface ProductSalesRow { productId: number; productName: string; quantitySold: number; totalSales: number; }
export interface PurchaseRow {
  purchaseNumber: string; supplierName: string; purchaseDate: string;
  subtotal: number; taxAmount: number; totalAmount: number; status: PurchaseStatus;
}
export interface ValuationRow {
  productId: number; sku: string; name: string; quantity: number;
  purchasePrice: number; sellingPrice: number; stockValue: number; retailValue: number;
}
export interface ValuationReport { rows: ValuationRow[]; totalStockValue: number; totalRetailValue: number; }
export interface OutstandingRow {
  invoiceId: number; invoiceNumber: string; customerName: string; invoiceDate: string;
  grandTotal: number; amountPaid: number; balanceDue: number; paymentStatus: PaymentStatus; daysOutstanding: number;
}
export interface Dashboard {
  totalProducts: number;
  totalCustomers: number;
  totalSuppliers: number;
  totalSales: number;
  totalPurchases: number;
  outstandingAmount: number;
  lowStockCount: number;
  lowStockProducts: Product[];
  recentInvoices: Invoice[];
  monthlySales: SalesRow[];
  inventorySummary: InventorySummary;
}
