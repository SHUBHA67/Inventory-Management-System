package com.example.ims.service.impl;

import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.UserDto;
import com.example.ims.entity.Role;
import com.example.ims.entity.User;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.DuplicateResourceException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.UserMapper;
import com.example.ims.repository.RoleRepository;
import com.example.ims.repository.UserRepository;
import com.example.ims.security.SecurityUtils;
import com.example.ims.service.UserService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserMapper mapper;

    @Override
    @Transactional
    public UserDto.Response create(UserDto.Request r) {
        String username = r.username().trim();
        if (userRepository.existsByUsername(username)) {
            throw new DuplicateResourceException("Username already exists: " + username);
        }
        Role role = roleRepository.findByName(r.role())
                .orElseThrow(() -> new ResourceNotFoundException("Role", r.role()));
        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(r.password()));
        user.setFullName(r.fullName().trim());
        user.setEmail(r.email());
        user.setRole(role);
        return mapper.toResponse(userRepository.save(user));
    }

    @Override
    public PageResponse<UserDto.Response> list(Pageable pageable) {
        return PageResponse.of(userRepository.findAll(pageable), mapper::toResponse);
    }

    @Override
    @Transactional
    public UserDto.Response setEnabled(Long id, boolean enabled) {
        User user = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id));
        if (!enabled && user.getUsername().equals(SecurityUtils.currentUsername())) {
            throw new BusinessException("You cannot disable your own account");
        }
        user.setEnabled(enabled);
        return mapper.toResponse(user);
    }
}
