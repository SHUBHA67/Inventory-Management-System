package com.example.ims.dto;

import com.example.ims.entity.enums.RoleName;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class UserDto {

    private UserDto() {
    }

    public record Request(
            @NotBlank @Size(min = 3, max = 50) String username,
            @NotBlank @Size(min = 6, max = 100) String password,
            @NotBlank @Size(max = 100) String fullName,
            @Email @Size(max = 120) String email,
            @NotNull RoleName role) {
    }

    public record Response(
            Long id,
            String username,
            String fullName,
            String email,
            RoleName role,
            boolean enabled) {
    }
}
