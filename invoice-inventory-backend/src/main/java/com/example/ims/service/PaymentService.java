package com.example.ims.service;

import java.util.List;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.PaymentDto;

public interface PaymentService {

    PaymentDto.Response record(Long invoiceId, PaymentDto.Request request);

    List<PaymentDto.Response> listByInvoice(Long invoiceId);

    PageResponse<PaymentDto.Response> listAll(Pageable pageable);

    void delete(Long paymentId);
}
