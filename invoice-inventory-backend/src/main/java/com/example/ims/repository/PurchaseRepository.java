package com.example.ims.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ims.entity.Purchase;
import com.example.ims.entity.enums.PurchaseStatus;

import jakarta.persistence.LockModeType;

public interface PurchaseRepository extends JpaRepository<Purchase, Long>, JpaSpecificationExecutor<Purchase> {

    /** Row lock so two people cannot "receive" the same purchase at the same moment. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Purchase p where p.id = :id")
    Optional<Purchase> findByIdForUpdate(@Param("id") Long id);

    boolean existsBySupplierId(Long supplierId);

    @Query("select sum(p.totalAmount) from Purchase p where p.status = :status")
    BigDecimal sumTotalByStatus(@Param("status") PurchaseStatus status);

    List<Purchase> findByStatusAndPurchaseDateBetweenOrderByPurchaseDateAsc(
            PurchaseStatus status, LocalDate from, LocalDate to);
}
