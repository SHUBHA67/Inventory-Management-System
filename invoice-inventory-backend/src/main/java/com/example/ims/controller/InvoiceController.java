package com.example.ims.controller;

import java.time.LocalDate;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.InvoiceDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.PaymentStatus;
import com.example.ims.service.InvoicePdfService;
import com.example.ims.service.InvoiceService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final InvoicePdfService pdfService;

    /**
     * POST /api/invoices                 -> creates a DRAFT (no stock change)
     * POST /api/invoices?finalize=true   -> creates AND finalizes in one transaction (stock deducted)
     */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InvoiceDto.Response create(
            @Valid @RequestBody InvoiceDto.Request request,
            @RequestParam(name = "finalize", defaultValue = "false") boolean finalizeNow) {
        return invoiceService.create(request, finalizeNow);
    }

    @PostMapping("/{id}/finalize")
    public InvoiceDto.Response finalizeInvoice(@PathVariable Long id) {
        return invoiceService.finalizeInvoice(id);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public InvoiceDto.Response cancel(@PathVariable Long id, @Valid @RequestBody InvoiceDto.CancelRequest request) {
        return invoiceService.cancel(id, request.reason());
    }

    @GetMapping("/{id}")
    public InvoiceDto.Response get(@PathVariable Long id) {
        return invoiceService.getById(id);
    }

    @GetMapping
    public PageResponse<InvoiceDto.Response> search(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) InvoiceStatus status,
            @RequestParam(required = false) PaymentStatus paymentStatus,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return invoiceService.search(search, customerId, status, paymentStatus, from, to, pageable);
    }

    /**
     * GET /api/invoices/5/pdf                -> opens inline (use this to print)
     * GET /api/invoices/5/pdf?download=true  -> downloads as a file
     */
    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> pdf(@PathVariable Long id,
                                      @RequestParam(defaultValue = "false") boolean download) {
        InvoicePdfService.PdfDocument doc = pdfService.generate(id);
        ContentDisposition disposition = (download ? ContentDisposition.attachment() : ContentDisposition.inline())
                .filename(doc.fileName()).build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(doc.content());
    }

    /** Only DRAFT invoices can be deleted; finalized ones must be cancelled. */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDraft(@PathVariable Long id) {
        invoiceService.deleteDraft(id);
    }
}
