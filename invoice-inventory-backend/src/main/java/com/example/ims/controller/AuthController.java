package com.example.ims.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.ims.dto.AuthDto;
import com.example.ims.dto.UserDto;
import com.example.ims.service.AuthService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

/** Logout is handled by the frontend simply discarding the token (JWT is stateless). */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public AuthDto.LoginResponse login(@Valid @RequestBody AuthDto.LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserDto.Response me() {
        return authService.currentUser();
    }
}
