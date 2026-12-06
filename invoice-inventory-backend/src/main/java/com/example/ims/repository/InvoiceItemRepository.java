package com.example.ims.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ims.entity.InvoiceItem;
import com.example.ims.entity.enums.InvoiceStatus;

public interface InvoiceItemRepository extends JpaRepository<InvoiceItem, Long> {

    boolean existsByProductId(Long productId);

    /** Rows: [productId, productName, totalQuantity, totalAmount] */
    @Query("select ii.product.id, ii.productName, sum(ii.quantity), sum(ii.totalAmount) "
            + "from InvoiceItem ii join ii.invoice inv "
            + "where inv.invoiceStatus = :status and inv.invoiceDate between :from and :to "
            + "group by ii.product.id, ii.productName "
            + "order by sum(ii.totalAmount) desc")
    List<Object[]> productSales(@Param("status") InvoiceStatus status,
                                @Param("from") LocalDate from,
                                @Param("to") LocalDate to);
}
