package com.example.ims.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.ims.dto.ProductDto;
import com.example.ims.dto.ReportDto;
import com.example.ims.entity.enums.ReportPeriod;
import com.example.ims.service.ReportService;

import lombok.RequiredArgsConstructor;

/** Reports are ADMIN-only. Dates use the format yyyy-MM-dd. */
@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    /** period = DAILY | MONTHLY | YEARLY (defaults: last 30 days / 12 months / 5 years) */
    @GetMapping("/sales")
    public List<ReportDto.SalesRow> sales(
            @RequestParam(defaultValue = "MONTHLY") ReportPeriod period,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.salesReport(period, from, to);
    }

    @GetMapping("/product-sales")
    public List<ReportDto.ProductSalesRow> productSales(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.productSales(from, to);
    }

    @GetMapping("/purchases")
    public List<ReportDto.PurchaseRow> purchases(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return reportService.purchaseReport(from, to);
    }

    @GetMapping("/low-stock")
    public List<ProductDto.Response> lowStock() {
        return reportService.lowStockReport();
    }

    @GetMapping("/inventory-valuation")
    public ReportDto.ValuationReport inventoryValuation() {
        return reportService.inventoryValuation();
    }

    @GetMapping("/outstanding-invoices")
    public List<ReportDto.OutstandingRow> outstanding() {
        return reportService.outstandingInvoices();
    }
}
