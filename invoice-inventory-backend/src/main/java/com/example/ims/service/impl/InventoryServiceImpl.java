package com.example.ims.service.impl;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.InventoryDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;
import com.example.ims.entity.Product;
import com.example.ims.entity.StockMovement;
import com.example.ims.entity.enums.AdjustmentType;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.ReferenceType;
import com.example.ims.mapper.ProductMapper;
import com.example.ims.mapper.StockMovementMapper;
import com.example.ims.repository.ProductRepository;
import com.example.ims.repository.StockMovementRepository;
import com.example.ims.service.InventoryService;
import com.example.ims.service.StockService;
import com.example.ims.util.MoneyUtil;

import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InventoryServiceImpl implements InventoryService {

    private final ProductRepository productRepository;
    private final StockMovementRepository movementRepository;
    private final StockService stockService;
    private final ProductMapper productMapper;
    private final StockMovementMapper movementMapper;

    @Override
    public InventoryDto.Summary summary() {
        Long units = productRepository.sumQuantity();
        return new InventoryDto.Summary(
                productRepository.count(),
                units == null ? 0 : units,
                MoneyUtil.nz(productRepository.sumStockValue()),
                MoneyUtil.nz(productRepository.sumRetailValue()),
                productRepository.countLowStock(),
                productRepository.countByQuantityLessThanEqual(0));
    }

    @Override
    public PageResponse<ProductDto.Response> lowStock(Pageable pageable) {
        return PageResponse.of(productRepository.findLowStock(pageable), productMapper::toResponse);
    }

    @Override
    public PageResponse<InventoryDto.MovementResponse> movements(Long productId, MovementType type,
                                                                 LocalDate from, LocalDate to, Pageable pageable) {
        Specification<StockMovement> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (productId != null) {
                ps.add(cb.equal(root.get("product").get("id"), productId));
            }
            if (type != null) {
                ps.add(cb.equal(root.get("movementType"), type));
            }
            if (from != null) {
                ps.add(cb.greaterThanOrEqualTo(root.<LocalDateTime>get("createdAt"), from.atStartOfDay()));
            }
            if (to != null) {
                ps.add(cb.lessThan(root.<LocalDateTime>get("createdAt"), to.plusDays(1).atStartOfDay()));
            }
            return cb.and(ps.toArray(new Predicate[0]));
        };
        return PageResponse.of(movementRepository.findAll(spec, pageable), movementMapper::toResponse);
    }

    @Override
    @Transactional
    public InventoryDto.MovementResponse adjust(InventoryDto.AdjustmentRequest r) {
        Product product = stockService.lockProducts(Set.of(r.productId())).get(r.productId());
        MovementType type = r.type() == AdjustmentType.INCREASE
                ? MovementType.ADJUSTMENT_IN : MovementType.ADJUSTMENT_OUT;
        StockMovement m = stockService.move(product, type, r.quantity(),
                ReferenceType.ADJUSTMENT, null, r.reason().trim());
        return movementMapper.toResponse(m);
    }
}
