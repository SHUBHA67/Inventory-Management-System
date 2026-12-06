package com.example.ims.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ims.entity.Invoice;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.PaymentStatus;

import jakarta.persistence.LockModeType;

public interface InvoiceRepository extends JpaRepository<Invoice, Long>, JpaSpecificationExecutor<Invoice> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select i from Invoice i where i.id = :id")
    Optional<Invoice> findByIdForUpdate(@Param("id") Long id);

    boolean existsByCustomerId(Long customerId);

    List<Invoice> findTop5ByOrderByCreatedAtDesc();

    List<Invoice> findByInvoiceStatusAndInvoiceDateBetween(InvoiceStatus status, LocalDate from, LocalDate to);

    List<Invoice> findByInvoiceStatusAndPaymentStatusInOrderByInvoiceDateAsc(
            InvoiceStatus status, Collection<PaymentStatus> paymentStatuses);

    @Query("select sum(i.grandTotal) from Invoice i where i.invoiceStatus = :status")
    BigDecimal sumGrandTotalByStatus(@Param("status") InvoiceStatus status);

    @Query("select sum(i.grandTotal - i.amountPaid) from Invoice i "
            + "where i.invoiceStatus = :status and i.paymentStatus <> :paid")
    BigDecimal sumOutstanding(@Param("status") InvoiceStatus status, @Param("paid") PaymentStatus paid);
}
