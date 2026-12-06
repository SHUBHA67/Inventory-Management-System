package com.example.ims.service.impl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.example.ims.dto.InvoiceDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.entity.Customer;
import com.example.ims.entity.Invoice;
import com.example.ims.entity.InvoiceItem;
import com.example.ims.entity.Product;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.PaymentStatus;
import com.example.ims.entity.enums.ReferenceType;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.InsufficientStockException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.InvoiceMapper;
import com.example.ims.repository.CustomerRepository;
import com.example.ims.repository.InvoiceRepository;
import com.example.ims.repository.ProductRepository;
import com.example.ims.repository.StockMovementRepository;
import com.example.ims.service.InvoiceService;
import com.example.ims.service.StockService;
import com.example.ims.util.MoneyUtil;

import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;

/**
 * The heart of the system. Every public write method is ONE database transaction:
 * if anything fails (e.g. not enough stock), all changes are rolled back automatically.
 */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final StockMovementRepository movementRepository;
    private final StockService stockService;
    private final InvoiceMapper mapper;

    // ------------------------------------------------------------------ create
    @Override
    @Transactional
    public InvoiceDto.Response create(InvoiceDto.Request r, boolean finalizeNow) {
        Customer customer = customerRepository.findById(r.customerId())
                .orElseThrow(() -> new ResourceNotFoundException("Customer", r.customerId()));

        // Merge duplicate product lines: 2 + 3 of the same product = 5.
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (InvoiceDto.ItemRequest it : r.items()) {
            quantities.merge(it.productId(), it.quantity(), Integer::sum);
        }

        // When finalizing now we lock product rows so nobody else can sell the same stock meanwhile.
        Map<Long, Product> products = finalizeNow
                ? stockService.lockProducts(quantities.keySet())
                : loadProducts(quantities.keySet());

        // Business rules 1 + 2: check availability, refuse the sale if stock is not enough.
        quantities.forEach((productId, qty) -> assertStock(products.get(productId), qty));

        Invoice invoice = new Invoice();
        invoice.setInvoiceNumber("TMP-" + UUID.randomUUID().toString().substring(0, 8));
        invoice.setCustomer(customer);
        invoice.setCustomerName(customer.getName());          // snapshot
        invoice.setCustomerAddress(customer.getAddress());    // snapshot
        invoice.setCustomerGstNumber(customer.getGstNumber()); // snapshot
        invoice.setInvoiceDate(r.invoiceDate() != null ? r.invoiceDate() : LocalDate.now());
        invoice.setInterState(r.interState());
        invoice.setNotes(r.notes());
        invoice.setInvoiceStatus(InvoiceStatus.DRAFT);
        invoice.setPaymentStatus(PaymentStatus.UNPAID);
        invoice.setAmountPaid(MoneyUtil.zero());

        BigDecimal discount = r.discount() == null ? MoneyUtil.zero() : MoneyUtil.round(r.discount());
        calculate(invoice, quantities, products, discount);

        invoiceRepository.save(invoice);
        // Business rule 6: unique invoice number (derived from the unique primary key).
        invoice.setInvoiceNumber(String.format("INV-%d-%06d", invoice.getInvoiceDate().getYear(), invoice.getId()));

        if (finalizeNow) {
            applyFinalize(invoice, products);
        }
        return mapper.toResponse(invoice);
    }

    // ---------------------------------------------------------------- finalize
    @Override
    @Transactional
    public InvoiceDto.Response finalizeInvoice(Long id) {
        Invoice invoice = lockInvoice(id);
        if (invoice.getInvoiceStatus() != InvoiceStatus.DRAFT) {
            throw new BusinessException("Only DRAFT invoices can be finalized (current status: "
                    + invoice.getInvoiceStatus() + ")");
        }
        Map<Long, Product> products = stockService.lockProducts(
                invoice.getItems().stream().map(i -> i.getProduct().getId()).toList());
        applyFinalize(invoice, products);
        return mapper.toResponse(invoice);
    }

    // ------------------------------------------------------------------ cancel
    @Override
    @Transactional
    public InvoiceDto.Response cancel(Long id, String reason) {
        Invoice invoice = lockInvoice(id);
        if (invoice.getInvoiceStatus() == InvoiceStatus.CANCELLED) {
            throw new BusinessException("Invoice is already cancelled");
        }
        if (invoice.getAmountPaid().signum() > 0) {
            throw new BusinessException("This invoice has payments recorded. Remove the payments before cancelling.");
        }
        if (invoice.getInvoiceStatus() == InvoiceStatus.FINALIZED) {
            // Business rule 9: restore sold stock and record the reversal in the ledger.
            Map<Long, Product> products = stockService.lockProducts(
                    invoice.getItems().stream().map(i -> i.getProduct().getId()).toList());
            for (InvoiceItem item : invoice.getItems()) {
                stockService.move(products.get(item.getProduct().getId()), MovementType.CANCEL_RESTORE,
                        item.getQuantity(), ReferenceType.INVOICE, invoice.getId(),
                        "Cancelled " + invoice.getInvoiceNumber() + ": " + reason.trim());
            }
        }
        invoice.setInvoiceStatus(InvoiceStatus.CANCELLED); // Business rule 8: cancelled, never deleted
        invoice.setCancelReason(reason.trim());
        invoice.setCancelledAt(LocalDateTime.now());
        return mapper.toResponse(invoice);
    }

    @Override
    @Transactional
    public void deleteDraft(Long id) {
        Invoice invoice = lockInvoice(id);
        if (invoice.getInvoiceStatus() != InvoiceStatus.DRAFT) {
            throw new BusinessException("Finalized or cancelled invoices cannot be deleted. Cancel the invoice instead.");
        }
        invoiceRepository.delete(invoice);
    }

    // ------------------------------------------------------------------- reads
    @Override
    public InvoiceDto.Response getById(Long id) {
        return mapper.toResponse(invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", id)));
    }

    @Override
    public PageResponse<InvoiceDto.Response> search(String search, Long customerId, InvoiceStatus status,
                                                    PaymentStatus paymentStatus, LocalDate from, LocalDate to,
                                                    Pageable pageable) {
        Specification<Invoice> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (StringUtils.hasText(search)) {
                String like = "%" + search.trim().toLowerCase() + "%";
                ps.add(cb.or(
                        cb.like(cb.lower(root.get("invoiceNumber")), like),
                        cb.like(cb.lower(root.get("customerName")), like)));
            }
            if (customerId != null) {
                ps.add(cb.equal(root.get("customer").get("id"), customerId));
            }
            if (status != null) {
                ps.add(cb.equal(root.get("invoiceStatus"), status));
            }
            if (paymentStatus != null) {
                ps.add(cb.equal(root.get("paymentStatus"), paymentStatus));
            }
            if (from != null) {
                ps.add(cb.greaterThanOrEqualTo(root.<LocalDate>get("invoiceDate"), from));
            }
            if (to != null) {
                ps.add(cb.lessThanOrEqualTo(root.<LocalDate>get("invoiceDate"), to));
            }
            return cb.and(ps.toArray(new Predicate[0]));
        };
        return PageResponse.of(invoiceRepository.findAll(spec, pageable), mapper::toResponse);
    }

    @Override
    public PageResponse<InvoiceDto.Response> listByCustomer(Long customerId, Pageable pageable) {
        if (!customerRepository.existsById(customerId)) {
            throw new ResourceNotFoundException("Customer", customerId);
        }
        return search(null, customerId, null, null, null, null, pageable);
    }

    // ----------------------------------------------------------------- helpers
    private Invoice lockInvoice(Long id) {
        return invoiceRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", id));
    }

    private Map<Long, Product> loadProducts(Collection<Long> ids) {
        Map<Long, Product> map = productRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));
        for (Long id : ids) {
            if (!map.containsKey(id)) {
                throw new ResourceNotFoundException("Product", id);
            }
        }
        return map;
    }

    private void assertStock(Product product, int requested) {
        if (product.getQuantity() < requested) {
            throw new InsufficientStockException(String.format(
                    "Insufficient stock for '%s' (SKU %s). Available: %d, requested: %d",
                    product.getName(), product.getSku(), product.getQuantity(), requested));
        }
    }

    /** Deducts stock (business rule 3) and marks the invoice FINALIZED. Runs inside the caller's transaction. */
    private void applyFinalize(Invoice invoice, Map<Long, Product> lockedProducts) {
        if (movementRepository.existsByReferenceTypeAndReferenceIdAndMovementType(
                ReferenceType.INVOICE, invoice.getId(), MovementType.SALE_OUT)) {
            throw new BusinessException("Stock has already been deducted for this invoice");
        }
        for (InvoiceItem item : invoice.getItems()) {
            stockService.move(lockedProducts.get(item.getProduct().getId()), MovementType.SALE_OUT,
                    item.getQuantity(), ReferenceType.INVOICE, invoice.getId(),
                    "Sale - " + invoice.getInvoiceNumber());
        }
        invoice.setInvoiceStatus(InvoiceStatus.FINALIZED);
        invoice.setFinalizedAt(LocalDateTime.now());
    }

    /**
     * Builds the invoice lines (with price/tax SNAPSHOTS) and all totals.
     *
     * lineBase     = unitPrice x quantity
     * lineDiscount = this line's proportional share of the invoice discount
     * taxable      = lineBase - lineDiscount
     * lineTax      = taxable x taxRate / 100
     * grandTotal   = subtotal - discount + totalTax
     * Intra-state: tax is split into CGST + SGST (half each). Inter-state: all tax is IGST.
     */
    private void calculate(Invoice invoice, Map<Long, Integer> quantities,
                           Map<Long, Product> products, BigDecimal discount) {
        List<InvoiceItem> items = new ArrayList<>();
        List<BigDecimal> bases = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> e : quantities.entrySet()) {
            Product p = products.get(e.getKey());
            InvoiceItem item = new InvoiceItem();
            item.setProduct(p);
            item.setProductName(p.getName());   // snapshot
            item.setSku(p.getSku());            // snapshot
            item.setQuantity(e.getValue());
            item.setUnitPrice(p.getSellingPrice()); // snapshot
            item.setTaxRate(p.getTaxRate());        // snapshot
            BigDecimal base = MoneyUtil.round(p.getSellingPrice().multiply(BigDecimal.valueOf(e.getValue())));
            bases.add(base);
            subtotal = subtotal.add(base);
            items.add(item);
        }
        subtotal = MoneyUtil.round(subtotal);
        if (discount.compareTo(subtotal) > 0) {
            throw new BusinessException("Discount cannot be greater than the subtotal (" + subtotal + ")");
        }

        BigDecimal allocated = BigDecimal.ZERO;
        BigDecimal totalTax = BigDecimal.ZERO;
        for (int i = 0; i < items.size(); i++) {
            InvoiceItem item = items.get(i);
            BigDecimal base = bases.get(i);
            BigDecimal lineDiscount;
            if (subtotal.signum() == 0) {
                lineDiscount = MoneyUtil.zero();
            } else if (i == items.size() - 1) {
                lineDiscount = discount.subtract(allocated); // remainder, so shares add up exactly
            } else {
                lineDiscount = discount.multiply(base).divide(subtotal, 2, RoundingMode.HALF_UP);
            }
            allocated = allocated.add(lineDiscount);

            BigDecimal taxable = base.subtract(lineDiscount);
            BigDecimal tax = MoneyUtil.percentOf(taxable, item.getTaxRate());
            item.setDiscountAmount(MoneyUtil.round(lineDiscount));
            item.setTaxAmount(tax);
            item.setTotalAmount(MoneyUtil.round(taxable.add(tax)));
            totalTax = totalTax.add(tax);
            invoice.addItem(item);
        }

        totalTax = MoneyUtil.round(totalTax);
        BigDecimal cgst = MoneyUtil.zero();
        BigDecimal sgst = MoneyUtil.zero();
        BigDecimal igst = MoneyUtil.zero();
        if (invoice.isInterState()) {
            igst = totalTax;
        } else {
            cgst = totalTax.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
            sgst = totalTax.subtract(cgst);
        }

        invoice.setSubtotal(subtotal);
        invoice.setDiscount(discount);
        invoice.setTaxAmount(totalTax);
        invoice.setCgstAmount(cgst);
        invoice.setSgstAmount(sgst);
        invoice.setIgstAmount(igst);
        invoice.setGrandTotal(MoneyUtil.round(subtotal.subtract(discount).add(totalTax)));
    }
}
