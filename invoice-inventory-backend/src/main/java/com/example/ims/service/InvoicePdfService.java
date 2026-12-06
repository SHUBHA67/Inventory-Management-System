package com.example.ims.service;

public interface InvoicePdfService {

    PdfDocument generate(Long invoiceId);

    record PdfDocument(String fileName, byte[] content) {
    }
}
