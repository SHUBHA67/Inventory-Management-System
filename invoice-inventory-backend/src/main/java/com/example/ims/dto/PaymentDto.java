package com.example.ims.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.example.ims.entity.enums.PaymentMethod;

import jakarta.validation.constraints.*;

public final class PaymentDto {

    private PaymentDto() {
    }

    public record Request(
            @NotNull @DecimalMin(value = "0.01", message = "Amount must be greater than zero")
            @Digits(integer = 12, fraction = 2) BigDecimal amount,
            LocalDate paymentDate,
            @NotNull PaymentMethod paymentMethod,
            @Size(max = 255) String notes) {
    }

    public record Response(
            Long id,
            Long invoiceId,
            String invoiceNumber,
            BigDecimal amount,
            LocalDate paymentDate,
            PaymentMethod paymentMethod,
            String notes,
            String createdBy,
            LocalDateTime createdAt) {
    }
}
