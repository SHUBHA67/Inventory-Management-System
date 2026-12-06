package com.example.ims.service;

import com.example.ims.dto.AuthDto;
import com.example.ims.dto.UserDto;

public interface AuthService {

    AuthDto.LoginResponse login(AuthDto.LoginRequest request);

    UserDto.Response currentUser();
}
