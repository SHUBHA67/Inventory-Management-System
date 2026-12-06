package com.example.ims.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ims.entity.StockMovement;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.ReferenceType;

public interface StockMovementRepository
        extends JpaRepository<StockMovement, Long>, JpaSpecificationExecutor<StockMovement> {

    /** Used to guarantee that one purchase/invoice never changes stock twice. */
    boolean existsByReferenceTypeAndReferenceIdAndMovementType(
            ReferenceType referenceType, Long referenceId, MovementType movementType);

    @Modifying
    @Query("delete from StockMovement m where m.product.id = :productId")
    void deleteByProductId(@Param("productId") Long productId);
}
