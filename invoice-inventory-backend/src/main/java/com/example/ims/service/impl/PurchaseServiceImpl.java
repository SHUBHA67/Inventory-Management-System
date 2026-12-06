package com.example.ims.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.PurchaseDto;
import com.example.ims.entity.Product;
import com.example.ims.entity.Purchase;
import com.example.ims.entity.PurchaseItem;
import com.example.ims.entity.Supplier;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.PurchaseStatus;
import com.example.ims.entity.enums.ReferenceType;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.PurchaseMapper;
import com.example.ims.repository.ProductRepository;
import com.example.ims.repository.PurchaseRepository;
import com.example.ims.repository.StockMovementRepository;
import com.example.ims.repository.SupplierRepository;
import com.example.ims.service.PurchaseService;
import com.example.ims.service.StockService;
import com.example.ims.util.MoneyUtil;

import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PurchaseServiceImpl implements PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final StockMovementRepository movementRepository;
    private final StockService stockService;
    private final PurchaseMapper mapper;

    @Override
    @Transactional
    public PurchaseDto.Response create(PurchaseDto.Request r) {
        Supplier supplier = supplierRepository.findById(r.supplierId())
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", r.supplierId()));

        Purchase purchase = new Purchase();
        purchase.setPurchaseNumber("TMP-" + UUID.randomUUID().toString().substring(0, 8));
        purchase.setSupplier(supplier);
        purchase.setPurchaseDate(r.purchaseDate() != null ? r.purchaseDate() : LocalDate.now());
        purchase.setNotes(r.notes());
        purchase.setStatus(PurchaseStatus.PENDING);

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal taxTotal = BigDecimal.ZERO;
        for (PurchaseDto.ItemRequest ir : r.items()) {
            Product product = productRepository.findById(ir.productId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product", ir.productId()));
            BigDecimal taxRate = ir.taxRate() != null ? ir.taxRate() : product.getTaxRate();
            BigDecimal unitPrice = MoneyUtil.round(ir.unitPrice());
            BigDecimal base = MoneyUtil.round(unitPrice.multiply(BigDecimal.valueOf(ir.quantity())));
            BigDecimal tax = MoneyUtil.percentOf(base, taxRate);

            PurchaseItem item = new PurchaseItem();
            item.setProduct(product);
            item.setProductName(product.getName());
            item.setQuantity(ir.quantity());
            item.setUnitPrice(unitPrice);
            item.setTaxRate(taxRate);
            item.setTaxAmount(tax);
            item.setTotalAmount(base.add(tax));
            purchase.addItem(item);

            subtotal = subtotal.add(base);
            taxTotal = taxTotal.add(tax);
        }
        purchase.setSubtotal(MoneyUtil.round(subtotal));
        purchase.setTaxAmount(MoneyUtil.round(taxTotal));
        purchase.setTotalAmount(MoneyUtil.round(subtotal.add(taxTotal)));

        purchaseRepository.save(purchase);
        purchase.setPurchaseNumber(
                String.format("PUR-%d-%06d", purchase.getPurchaseDate().getYear(), purchase.getId()));
        return mapper.toResponse(purchase);
    }

    @Override
    public PurchaseDto.Response getById(Long id) {
        return mapper.toResponse(find(id));
    }

    @Override
    public PageResponse<PurchaseDto.Response> search(String search, Long supplierId, PurchaseStatus status,
                                                     Pageable pageable) {
        Specification<Purchase> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (StringUtils.hasText(search)) {
                ps.add(cb.like(cb.lower(root.get("purchaseNumber")), "%" + search.trim().toLowerCase() + "%"));
            }
            if (supplierId != null) {
                ps.add(cb.equal(root.get("supplier").get("id"), supplierId));
            }
            if (status != null) {
                ps.add(cb.equal(root.get("status"), status));
            }
            return cb.and(ps.toArray(new Predicate[0]));
        };
        return PageResponse.of(purchaseRepository.findAll(spec, pageable), mapper::toResponse);
    }

    @Override
    public PageResponse<PurchaseDto.Response> listBySupplier(Long supplierId, Pageable pageable) {
        if (!supplierRepository.existsById(supplierId)) {
            throw new ResourceNotFoundException("Supplier", supplierId);
        }
        return search(null, supplierId, null, pageable);
    }

    @Override
    @Transactional
    public PurchaseDto.Response receive(Long id) {
        // Lock the purchase row: a second "receive" waits, then sees RECEIVED and is rejected.
        Purchase purchase = purchaseRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase", id));

        if (purchase.getStatus() == PurchaseStatus.RECEIVED) {
            throw new BusinessException("Purchase is already received. Stock was not updated again.");
        }
        if (purchase.getStatus() == PurchaseStatus.CANCELLED) {
            throw new BusinessException("A cancelled purchase cannot be received");
        }
        // Second safety net: the stock ledger itself.
        if (movementRepository.existsByReferenceTypeAndReferenceIdAndMovementType(
                ReferenceType.PURCHASE, purchase.getId(), MovementType.PURCHASE_IN)) {
            throw new BusinessException("Stock for this purchase has already been added");
        }

        Map<Long, Product> products = stockService.lockProducts(
                purchase.getItems().stream().map(i -> i.getProduct().getId()).toList());

        for (PurchaseItem item : purchase.getItems()) {
            stockService.move(products.get(item.getProduct().getId()), MovementType.PURCHASE_IN,
                    item.getQuantity(), ReferenceType.PURCHASE, purchase.getId(),
                    "Purchase " + purchase.getPurchaseNumber() + " received");
        }
        purchase.setStatus(PurchaseStatus.RECEIVED);
        purchase.setReceivedAt(LocalDateTime.now());
        return mapper.toResponse(purchase);
    }

    @Override
    @Transactional
    public PurchaseDto.Response cancel(Long id) {
        Purchase purchase = purchaseRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Purchase", id));
        if (purchase.getStatus() != PurchaseStatus.PENDING) {
            throw new BusinessException("Only PENDING purchases can be cancelled");
        }
        purchase.setStatus(PurchaseStatus.CANCELLED);
        return mapper.toResponse(purchase);
    }

    private Purchase find(Long id) {
        return purchaseRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Purchase", id));
    }
}
