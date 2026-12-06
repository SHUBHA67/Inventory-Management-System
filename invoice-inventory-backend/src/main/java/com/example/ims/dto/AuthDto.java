package com.example.ims.dto;

import jakarta.validation.constraints.NotBlank;

public final class AuthDto {

    private AuthDto() {
    }

    public record LoginRequest(
            @NotBlank String username,
            @NotBlank String password) {
    }

    public record LoginResponse(
            String token,
            String tokenType,
            String username,
            String fullName,
            String role,
            long expiresInMs) {
    }
}
