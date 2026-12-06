package com.example.ims.service.impl;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.entity.Product;
import com.example.ims.entity.StockMovement;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.ReferenceType;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.InsufficientStockException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.repository.ProductRepository;
import com.example.ims.repository.StockMovementRepository;
import com.example.ims.security.SecurityUtils;
import com.example.ims.service.StockService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StockServiceImpl implements StockService {

    private final ProductRepository productRepository;
    private final StockMovementRepository movementRepository;

    @Override
    @Transactional(propagation = Propagation.MANDATORY) // must join the caller's transaction
    public StockMovement move(Product product, MovementType type, int quantity,
                              ReferenceType referenceType, Long referenceId, String reason) {
        if (quantity <= 0) {
            throw new BusinessException("Stock quantity must be greater than zero");
        }
        int change = type.isIncoming() ? quantity : -quantity;
        int newBalance = product.getQuantity() + change;
        if (newBalance < 0) {
            throw new InsufficientStockException(String.format(
                    "Insufficient stock for '%s' (SKU %s). Available: %d, requested: %d",
                    product.getName(), product.getSku(), product.getQuantity(), quantity));
        }
        product.setQuantity(newBalance); // managed entity -> saved automatically at commit

        StockMovement movement = new StockMovement();
        movement.setProduct(product);
        movement.setMovementType(type);
        movement.setQuantityChange(change);
        movement.setBalanceAfter(newBalance);
        movement.setReferenceType(referenceType);
        movement.setReferenceId(referenceId);
        movement.setReason(reason);
        movement.setCreatedBy(SecurityUtils.currentUsername());
        return movementRepository.save(movement);
    }

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public Map<Long, Product> lockProducts(Collection<Long> productIds) {
        Set<Long> unique = new HashSet<>(productIds);
        List<Product> products = productRepository.findAllByIdForUpdate(unique);
        Map<Long, Product> byId = products.stream().collect(Collectors.toMap(Product::getId, Function.identity()));
        for (Long id : unique) {
            if (!byId.containsKey(id)) {
                throw new ResourceNotFoundException("Product", id);
            }
        }
        return byId;
    }
}
