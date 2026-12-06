package com.example.ims.service;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.UserDto;

public interface UserService {

    UserDto.Response create(UserDto.Request request);

    PageResponse<UserDto.Response> list(Pageable pageable);

    UserDto.Response setEnabled(Long id, boolean enabled);
}
