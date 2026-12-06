package com.example.ims.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ims.entity.Supplier;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {

    @Query("select s from Supplier s where lower(s.name) like lower(concat('%', :q, '%')) "
            + "or s.phone like concat('%', :q, '%') or lower(s.email) like lower(concat('%', :q, '%'))")
    Page<Supplier> search(@Param("q") String q, Pageable pageable);
}
