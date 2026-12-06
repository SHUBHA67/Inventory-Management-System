package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.CustomerDto;
import com.example.ims.entity.Customer;

@Component
public class CustomerMapper {

    public CustomerDto.Response toResponse(Customer c) {
        return new CustomerDto.Response(c.getId(), c.getName(), c.getPhone(), c.getEmail(),
                c.getAddress(), c.getGstNumber(), c.getCreatedAt());
    }
}
