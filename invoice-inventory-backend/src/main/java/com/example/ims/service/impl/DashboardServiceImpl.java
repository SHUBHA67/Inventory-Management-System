package com.example.ims.service.impl;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.DashboardDto;
import com.example.ims.dto.InvoiceDto;
import com.example.ims.dto.ProductDto;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.PaymentStatus;
import com.example.ims.entity.enums.PurchaseStatus;
import com.example.ims.entity.enums.ReportPeriod;
import com.example.ims.mapper.InvoiceMapper;
import com.example.ims.mapper.ProductMapper;
import com.example.ims.repository.CustomerRepository;
import com.example.ims.repository.InvoiceRepository;
import com.example.ims.repository.ProductRepository;
import com.example.ims.repository.PurchaseRepository;
import com.example.ims.repository.SupplierRepository;
import com.example.ims.service.DashboardService;
import com.example.ims.service.InventoryService;
import com.example.ims.service.ReportService;
import com.example.ims.util.MoneyUtil;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final InvoiceRepository invoiceRepository;
    private final PurchaseRepository purchaseRepository;
    private final InventoryService inventoryService;
    private final ReportService reportService;
    private final ProductMapper productMapper;
    private final InvoiceMapper invoiceMapper;

    @Override
    public DashboardDto.Response getDashboard() {
        List<ProductDto.Response> lowStock = productRepository
                .findLowStock(PageRequest.of(0, 10, Sort.by("quantity").ascending()))
                .getContent().stream().map(productMapper::toResponse).toList();

        List<InvoiceDto.Response> recent = invoiceRepository.findTop5ByOrderByCreatedAtDesc()
                .stream().map(invoiceMapper::toResponse).toList();

        return new DashboardDto.Response(
                productRepository.count(),
                customerRepository.count(),
                supplierRepository.count(),
                MoneyUtil.nz(invoiceRepository.sumGrandTotalByStatus(InvoiceStatus.FINALIZED)),
                MoneyUtil.nz(purchaseRepository.sumTotalByStatus(PurchaseStatus.RECEIVED)),
                MoneyUtil.nz(invoiceRepository.sumOutstanding(InvoiceStatus.FINALIZED, PaymentStatus.PAID)),
                productRepository.countLowStock(),
                lowStock,
                recent,
                reportService.salesReport(ReportPeriod.MONTHLY, null, null),
                inventoryService.summary());
    }
}
