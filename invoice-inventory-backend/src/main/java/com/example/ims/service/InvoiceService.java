package com.example.ims.service;

import java.time.LocalDate;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.InvoiceDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.PaymentStatus;

public interface InvoiceService {

    /** Creates a DRAFT invoice; when finalizeNow is true it is also finalized (stock deducted) in the same transaction. */
    InvoiceDto.Response create(InvoiceDto.Request request, boolean finalizeNow);

    InvoiceDto.Response finalizeInvoice(Long id);

    InvoiceDto.Response cancel(Long id, String reason);

    /** Only DRAFT invoices can be deleted. */
    void deleteDraft(Long id);

    InvoiceDto.Response getById(Long id);

    PageResponse<InvoiceDto.Response> search(String search, Long customerId, InvoiceStatus status,
                                             PaymentStatus paymentStatus, LocalDate from, LocalDate to,
                                             Pageable pageable);

    PageResponse<InvoiceDto.Response> listByCustomer(Long customerId, Pageable pageable);
}
