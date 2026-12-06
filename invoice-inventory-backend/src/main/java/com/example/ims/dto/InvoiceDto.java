package com.example.ims.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.PaymentStatus;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public final class InvoiceDto {

    private InvoiceDto() {
    }

    /** Price and tax are NOT sent by the client - the server reads them from the product. */
    public record ItemRequest(
            @NotNull Long productId,
            @NotNull @Min(1) Integer quantity) {
    }

    public record Request(
            @NotNull Long customerId,
            LocalDate invoiceDate,
            @DecimalMin("0.00") @Digits(integer = 12, fraction = 2) BigDecimal discount,
            boolean interState,
            @Size(max = 255) String notes,
            @NotEmpty(message = "At least one item is required") @Valid List<ItemRequest> items) {
    }

    public record CancelRequest(
            @NotBlank(message = "Cancellation reason is required") @Size(max = 255) String reason) {
    }

    public record ItemResponse(
            Long id,
            Long productId,
            String productName,
            String sku,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal taxRate,
            BigDecimal discountAmount,
            BigDecimal taxAmount,
            BigDecimal totalAmount) {
    }

    public record Response(
            Long id,
            String invoiceNumber,
            Long customerId,
            String customerName,
            String customerAddress,
            String customerGstNumber,
            LocalDate invoiceDate,
            BigDecimal subtotal,
            BigDecimal discount,
            BigDecimal taxAmount,
            BigDecimal cgstAmount,
            BigDecimal sgstAmount,
            BigDecimal igstAmount,
            BigDecimal grandTotal,
            BigDecimal amountPaid,
            BigDecimal balanceDue,
            PaymentStatus paymentStatus,
            InvoiceStatus invoiceStatus,
            boolean interState,
            String notes,
            String cancelReason,
            LocalDateTime finalizedAt,
            LocalDateTime cancelledAt,
            List<ItemResponse> items,
            LocalDateTime createdAt) {
    }
}
