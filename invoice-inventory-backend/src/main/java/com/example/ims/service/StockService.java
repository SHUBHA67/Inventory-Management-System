package com.example.ims.service;

import java.util.Collection;
import java.util.Map;

import com.example.ims.entity.Product;
import com.example.ims.entity.StockMovement;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.ReferenceType;

/**
 * The ONLY place that changes Product.quantity. Every change writes a StockMovement row.
 * Must be called inside an existing transaction.
 */
public interface StockService {

    StockMovement move(Product product, MovementType type, int quantity,
                       ReferenceType referenceType, Long referenceId, String reason);

    /** Loads the products with a row lock (ordered by id) and returns them keyed by id. */
    Map<Long, Product> lockProducts(Collection<Long> productIds);
}
