package com.example.ims.service;

import java.time.LocalDate;
import java.util.List;

import com.example.ims.dto.ProductDto;
import com.example.ims.dto.ReportDto;
import com.example.ims.entity.enums.ReportPeriod;

public interface ReportService {

    List<ReportDto.SalesRow> salesReport(ReportPeriod period, LocalDate from, LocalDate to);

    List<ReportDto.ProductSalesRow> productSales(LocalDate from, LocalDate to);

    List<ReportDto.PurchaseRow> purchaseReport(LocalDate from, LocalDate to);

    List<ProductDto.Response> lowStockReport();

    ReportDto.ValuationReport inventoryValuation();

    List<ReportDto.OutstandingRow> outstandingInvoices();
}
