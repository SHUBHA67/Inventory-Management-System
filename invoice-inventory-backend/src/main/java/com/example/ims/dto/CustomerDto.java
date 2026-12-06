package com.example.ims.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class CustomerDto {

    private CustomerDto() {
    }

    public record Request(
            @NotBlank(message = "Name is required") @Size(max = 150) String name,
            @Pattern(regexp = "^$|^[0-9+\\-\\s]{7,15}$", message = "Invalid phone number") String phone,
            @Email @Size(max = 120) String email,
            @Size(max = 255) String address,
            @Pattern(regexp = "^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$",
                    message = "Invalid GST number") String gstNumber) {
    }

    public record Response(
            Long id,
            String name,
            String phone,
            String email,
            String address,
            String gstNumber,
            LocalDateTime createdAt) {
    }
}
