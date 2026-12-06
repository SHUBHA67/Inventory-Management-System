package com.example.ims.service.impl;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.AuthDto;
import com.example.ims.dto.UserDto;
import com.example.ims.entity.User;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.UserMapper;
import com.example.ims.repository.UserRepository;
import com.example.ims.security.JwtService;
import com.example.ims.security.SecurityUtils;
import com.example.ims.service.AuthService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final UserMapper userMapper;

    @Override
    @Transactional(readOnly = true)
    public AuthDto.LoginResponse login(AuthDto.LoginRequest request) {
        // Throws BadCredentialsException (-> 401) when the username or password is wrong.
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username(), request.password()));
        UserDetails details = (UserDetails) auth.getPrincipal();
        User user = userRepository.findByUsername(details.getUsername())
                .orElseThrow(() -> new ResourceNotFoundException("User", details.getUsername()));
        String token = jwtService.generateToken(details);
        return new AuthDto.LoginResponse(token, "Bearer", user.getUsername(), user.getFullName(),
                user.getRole().getName().name(), jwtService.getExpirationMs());
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto.Response currentUser() {
        String username = SecurityUtils.currentUsername();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", username));
        return userMapper.toResponse(user);
    }
}
