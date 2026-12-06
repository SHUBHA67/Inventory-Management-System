package com.example.ims.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.ProductDto;
import com.example.ims.dto.ReportDto;
import com.example.ims.entity.Invoice;
import com.example.ims.entity.Product;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.PaymentStatus;
import com.example.ims.entity.enums.PurchaseStatus;
import com.example.ims.entity.enums.ReportPeriod;
import com.example.ims.exception.BusinessException;
import com.example.ims.mapper.ProductMapper;
import com.example.ims.repository.InvoiceItemRepository;
import com.example.ims.repository.InvoiceRepository;
import com.example.ims.repository.ProductRepository;
import com.example.ims.repository.PurchaseRepository;
import com.example.ims.service.ReportService;
import com.example.ims.util.MoneyUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportServiceImpl implements ReportService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final PurchaseRepository purchaseRepository;
    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    /** Running totals for one period (one chart bar). */
    private static class Acc {
        long count;
        BigDecimal subtotal = MoneyUtil.zero();
        BigDecimal discount = MoneyUtil.zero();
        BigDecimal tax = MoneyUtil.zero();
        BigDecimal total = MoneyUtil.zero();
    }

    @Override
    public List<ReportDto.SalesRow> salesReport(ReportPeriod period, LocalDate from, LocalDate to) {
        ReportPeriod p = period == null ? ReportPeriod.MONTHLY : period;
        LocalDate end = to != null ? to : LocalDate.now();
        LocalDate start = from != null ? from : switch (p) {
            case DAILY -> end.minusDays(29);
            case MONTHLY -> end.withDayOfMonth(1).minusMonths(11);
            case YEARLY -> LocalDate.of(end.getYear() - 4, 1, 1);
        };
        if (start.isAfter(end)) {
            throw new BusinessException("'from' date must not be after 'to' date");
        }
        if (p == ReportPeriod.DAILY && ChronoUnit.DAYS.between(start, end) > 366) {
            throw new BusinessException("Daily reports can cover at most 366 days");
        }

        // Pre-fill every period with zero so charts have no gaps.
        Map<String, Acc> buckets = new LinkedHashMap<>();
        switch (p) {
            case DAILY -> {
                for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
                    buckets.put(d.toString(), new Acc());
                }
            }
            case MONTHLY -> {
                for (YearMonth m = YearMonth.from(start); !m.isAfter(YearMonth.from(end)); m = m.plusMonths(1)) {
                    buckets.put(m.toString(), new Acc());
                }
            }
            case YEARLY -> {
                for (int y = start.getYear(); y <= end.getYear(); y++) {
                    buckets.put(String.valueOf(y), new Acc());
                }
            }
        }

        // Only FINALIZED invoices count as sales (drafts and cancelled invoices are ignored).
        for (Invoice inv : invoiceRepository.findByInvoiceStatusAndInvoiceDateBetween(
                InvoiceStatus.FINALIZED, start, end)) {
            Acc a = buckets.computeIfAbsent(keyOf(p, inv.getInvoiceDate()), k -> new Acc());
            a.count++;
            a.subtotal = a.subtotal.add(inv.getSubtotal());
            a.discount = a.discount.add(inv.getDiscount());
            a.tax = a.tax.add(inv.getTaxAmount());
            a.total = a.total.add(inv.getGrandTotal());
        }
        return buckets.entrySet().stream()
                .map(e -> new ReportDto.SalesRow(e.getKey(), e.getValue().count, e.getValue().subtotal,
                        e.getValue().discount, e.getValue().tax, e.getValue().total))
                .toList();
    }

    @Override
    public List<ReportDto.ProductSalesRow> productSales(LocalDate from, LocalDate to) {
        LocalDate end = to != null ? to : LocalDate.now();
        LocalDate start = from != null ? from : end.minusDays(29);
        return invoiceItemRepository.productSales(InvoiceStatus.FINALIZED, start, end).stream()
                .map(r -> new ReportDto.ProductSalesRow((Long) r[0], (String) r[1],
                        ((Number) r[2]).longValue(), MoneyUtil.nz((BigDecimal) r[3])))
                .toList();
    }

    @Override
    public List<ReportDto.PurchaseRow> purchaseReport(LocalDate from, LocalDate to) {
        LocalDate end = to != null ? to : LocalDate.now();
        LocalDate start = from != null ? from : end.minusDays(29);
        return purchaseRepository
                .findByStatusAndPurchaseDateBetweenOrderByPurchaseDateAsc(PurchaseStatus.RECEIVED, start, end)
                .stream()
                .map(p -> new ReportDto.PurchaseRow(p.getPurchaseNumber(), p.getSupplier().getName(),
                        p.getPurchaseDate(), p.getSubtotal(), p.getTaxAmount(), p.getTotalAmount(), p.getStatus()))
                .toList();
    }

    @Override
    public List<ProductDto.Response> lowStockReport() {
        return productRepository.findAllLowStock().stream().map(productMapper::toResponse).toList();
    }

    @Override
    public ReportDto.ValuationReport inventoryValuation() {
        BigDecimal totalCost = MoneyUtil.zero();
        BigDecimal totalRetail = MoneyUtil.zero();
        List<ReportDto.ValuationRow> rows = new java.util.ArrayList<>();
        for (Product p : productRepository.findAllByOrderByNameAsc()) {
            BigDecimal cost = MoneyUtil.round(p.getPurchasePrice().multiply(BigDecimal.valueOf(p.getQuantity())));
            BigDecimal retail = MoneyUtil.round(p.getSellingPrice().multiply(BigDecimal.valueOf(p.getQuantity())));
            totalCost = totalCost.add(cost);
            totalRetail = totalRetail.add(retail);
            rows.add(new ReportDto.ValuationRow(p.getId(), p.getSku(), p.getName(), p.getQuantity(),
                    p.getPurchasePrice(), p.getSellingPrice(), cost, retail));
        }
        return new ReportDto.ValuationReport(rows, totalCost, totalRetail);
    }

    @Override
    public List<ReportDto.OutstandingRow> outstandingInvoices() {
        LocalDate today = LocalDate.now();
        return invoiceRepository.findByInvoiceStatusAndPaymentStatusInOrderByInvoiceDateAsc(
                        InvoiceStatus.FINALIZED, List.of(PaymentStatus.UNPAID, PaymentStatus.PARTIALLY_PAID))
                .stream()
                .map(i -> new ReportDto.OutstandingRow(i.getId(), i.getInvoiceNumber(), i.getCustomerName(),
                        i.getInvoiceDate(), i.getGrandTotal(), i.getAmountPaid(),
                        i.getGrandTotal().subtract(i.getAmountPaid()), i.getPaymentStatus(),
                        ChronoUnit.DAYS.between(i.getInvoiceDate(), today)))
                .toList();
    }

    private String keyOf(ReportPeriod p, LocalDate date) {
        return switch (p) {
            case DAILY -> date.toString();
            case MONTHLY -> YearMonth.from(date).toString();
            case YEARLY -> String.valueOf(date.getYear());
        };
    }
}
