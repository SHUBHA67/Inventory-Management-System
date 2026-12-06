package com.example.ims.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class CategoryDto {

    private CategoryDto() {
    }

    public record Request(
            @NotBlank(message = "Category name is required") @Size(max = 100) String name,
            @Size(max = 255) String description) {
    }

    public record Response(Long id, String name, String description, long productCount) {
    }
}
