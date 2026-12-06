package com.example.ims.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import com.example.ims.entity.enums.PaymentStatus;
import com.example.ims.entity.enums.PurchaseStatus;

public final class ReportDto {

    private ReportDto() {
    }

    /** One bar/point in a sales chart. period = "2026-12-05", "2026-12" or "2026". */
    public record SalesRow(
            String period,
            long invoiceCount,
            BigDecimal subtotal,
            BigDecimal discount,
            BigDecimal taxAmount,
            BigDecimal totalSales) {
    }

    public record ProductSalesRow(
            Long productId,
            String productName,
            long quantitySold,
            BigDecimal totalSales) {
    }

    public record PurchaseRow(
            String purchaseNumber,
            String supplierName,
            LocalDate purchaseDate,
            BigDecimal subtotal,
            BigDecimal taxAmount,
            BigDecimal totalAmount,
            PurchaseStatus status) {
    }

    public record ValuationRow(
            Long productId,
            String sku,
            String name,
            int quantity,
            BigDecimal purchasePrice,
            BigDecimal sellingPrice,
            BigDecimal stockValue,
            BigDecimal retailValue) {
    }

    public record ValuationReport(
            List<ValuationRow> rows,
            BigDecimal totalStockValue,
            BigDecimal totalRetailValue) {
    }

    public record OutstandingRow(
            Long invoiceId,
            String invoiceNumber,
            String customerName,
            LocalDate invoiceDate,
            BigDecimal grandTotal,
            BigDecimal amountPaid,
            BigDecimal balanceDue,
            PaymentStatus paymentStatus,
            long daysOutstanding) {
    }
}
