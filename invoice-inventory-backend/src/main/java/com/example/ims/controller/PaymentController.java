package com.example.ims.controller;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.PaymentDto;
import com.example.ims.service.PaymentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Manual payment records only - there is no payment gateway. */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/invoices/{invoiceId}/payments")
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentDto.Response record(@PathVariable Long invoiceId, @Valid @RequestBody PaymentDto.Request request) {
        return paymentService.record(invoiceId, request);
    }

    @GetMapping("/invoices/{invoiceId}/payments")
    public List<PaymentDto.Response> byInvoice(@PathVariable Long invoiceId) {
        return paymentService.listByInvoice(invoiceId);
    }

    @GetMapping("/payments")
    public PageResponse<PaymentDto.Response> all(
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return paymentService.listAll(pageable);
    }

    @DeleteMapping("/payments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        paymentService.delete(id);
    }
}
