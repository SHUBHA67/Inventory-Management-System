package com.example.ims.dto;

import java.math.BigDecimal;
import java.util.List;

public final class DashboardDto {

    private DashboardDto() {
    }

    public record Response(
            long totalProducts,
            long totalCustomers,
            long totalSuppliers,
            BigDecimal totalSales,
            BigDecimal totalPurchases,
            BigDecimal outstandingAmount,
            long lowStockCount,
            List<ProductDto.Response> lowStockProducts,
            List<InvoiceDto.Response> recentInvoices,
            List<ReportDto.SalesRow> monthlySales,
            InventoryDto.Summary inventorySummary) {
    }
}
