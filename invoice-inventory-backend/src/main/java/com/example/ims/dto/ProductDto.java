package com.example.ims.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.*;

public final class ProductDto {

    private ProductDto() {
    }

    /**
     * quantity is only used when CREATING a product (opening stock).
     * Later stock changes must go through purchases, invoices or inventory adjustments.
     */
    public record Request(
            @NotBlank(message = "Product name is required") @Size(max = 200) String name,
            @NotBlank(message = "SKU is required") @Size(max = 50) String sku,
            @Size(max = 500) String description,
            @NotNull(message = "Category is required") Long categoryId,
            @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal purchasePrice,
            @NotNull @DecimalMin("0.00") @Digits(integer = 10, fraction = 2) BigDecimal sellingPrice,
            @DecimalMin("0.00") @DecimalMax("100.00") BigDecimal taxRate,
            @PositiveOrZero Integer quantity,
            @PositiveOrZero Integer minimumStock) {
    }

    public record Response(
            Long id,
            String name,
            String sku,
            String description,
            Long categoryId,
            String categoryName,
            BigDecimal purchasePrice,
            BigDecimal sellingPrice,
            BigDecimal taxRate,
            int quantity,
            int minimumStock,
            boolean lowStock,
            LocalDateTime createdAt,
            LocalDateTime updatedAt) {
    }
}
