package com.example.ims.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.example.ims.entity.enums.PurchaseStatus;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

public final class PurchaseDto {

    private PurchaseDto() {
    }

    public record ItemRequest(
            @NotNull Long productId,
            @NotNull @Min(1) Integer quantity,
            @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal unitPrice,
            @DecimalMin("0.00") @DecimalMax("100.00") BigDecimal taxRate) {
    }

    public record Request(
            @NotNull Long supplierId,
            LocalDate purchaseDate,
            @Size(max = 255) String notes,
            @NotEmpty(message = "At least one item is required") @Valid List<ItemRequest> items) {
    }

    public record ItemResponse(
            Long id,
            Long productId,
            String productName,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal taxRate,
            BigDecimal taxAmount,
            BigDecimal totalAmount) {
    }

    public record Response(
            Long id,
            String purchaseNumber,
            Long supplierId,
            String supplierName,
            LocalDate purchaseDate,
            BigDecimal subtotal,
            BigDecimal taxAmount,
            BigDecimal totalAmount,
            PurchaseStatus status,
            LocalDateTime receivedAt,
            String notes,
            List<ItemResponse> items,
            LocalDateTime createdAt) {
    }
}
