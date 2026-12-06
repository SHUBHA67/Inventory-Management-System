package com.example.ims.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ims.entity.Customer;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    @Query("select c from Customer c where lower(c.name) like lower(concat('%', :q, '%')) "
            + "or c.phone like concat('%', :q, '%') or lower(c.email) like lower(concat('%', :q, '%'))")
    Page<Customer> search(@Param("q") String q, Pageable pageable);
}
