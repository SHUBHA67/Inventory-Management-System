package com.example.ims.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ims.entity.Payment;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByInvoiceIdOrderByPaymentDateDescIdDesc(Long invoiceId);
}
