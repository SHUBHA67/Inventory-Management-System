package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.UserDto;
import com.example.ims.entity.User;

@Component
public class UserMapper {

    public UserDto.Response toResponse(User u) {
        return new UserDto.Response(u.getId(), u.getUsername(), u.getFullName(), u.getEmail(),
                u.getRole().getName(), u.isEnabled());
    }
}
