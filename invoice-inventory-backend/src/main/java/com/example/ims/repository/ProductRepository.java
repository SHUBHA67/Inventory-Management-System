package com.example.ims.repository;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ims.entity.Product;

import jakarta.persistence.LockModeType;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    boolean existsBySku(String sku);

    boolean existsBySkuAndIdNot(String sku, Long id);

    boolean existsByCategoryId(Long categoryId);

    long countByCategoryId(Long categoryId);

    /**
     * Loads products WITH a database row lock (SELECT ... FOR UPDATE), ordered by id so two
     * concurrent transactions always lock rows in the same order (prevents deadlocks and overselling).
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id in :ids order by p.id")
    List<Product> findAllByIdForUpdate(@Param("ids") Collection<Long> ids);

    @Query("select p from Product p where p.quantity <= p.minimumStock")
    Page<Product> findLowStock(Pageable pageable);

    @Query("select p from Product p where p.quantity <= p.minimumStock order by p.quantity asc, p.name asc")
    List<Product> findAllLowStock();

    @Query("select count(p) from Product p where p.quantity <= p.minimumStock")
    long countLowStock();

    long countByQuantityLessThanEqual(int quantity);

    @Query("select sum(p.quantity) from Product p")
    Long sumQuantity();

    @Query("select sum(p.purchasePrice * p.quantity) from Product p")
    BigDecimal sumStockValue();

    @Query("select sum(p.sellingPrice * p.quantity) from Product p")
    BigDecimal sumRetailValue();

    List<Product> findAllByOrderByNameAsc();
}
