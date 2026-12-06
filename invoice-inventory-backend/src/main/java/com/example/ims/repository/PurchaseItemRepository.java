package com.example.ims.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ims.entity.PurchaseItem;

public interface PurchaseItemRepository extends JpaRepository<PurchaseItem, Long> {

    boolean existsByProductId(Long productId);
}
