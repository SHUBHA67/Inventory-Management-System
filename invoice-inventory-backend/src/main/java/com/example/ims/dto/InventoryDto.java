package com.example.ims.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.example.ims.entity.enums.AdjustmentType;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.ReferenceType;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class InventoryDto {

    private InventoryDto() {
    }

    public record AdjustmentRequest(
            @NotNull Long productId,
            @NotNull AdjustmentType type,
            @NotNull @Min(1) Integer quantity,
            @NotBlank(message = "A reason is required for stock adjustments") @Size(max = 255) String reason) {
    }

    public record MovementResponse(
            Long id,
            Long productId,
            String productName,
            String sku,
            MovementType movementType,
            int quantityChange,
            int balanceAfter,
            ReferenceType referenceType,
            Long referenceId,
            String reason,
            String createdBy,
            LocalDateTime createdAt) {
    }

    public record Summary(
            long totalProducts,
            long totalUnits,
            BigDecimal inventoryValue,
            BigDecimal retailValue,
            long lowStockCount,
            long outOfStockCount) {
    }
}
