package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.SupplierDto;
import com.example.ims.entity.Supplier;

@Component
public class SupplierMapper {

    public SupplierDto.Response toResponse(Supplier s) {
        return new SupplierDto.Response(s.getId(), s.getName(), s.getPhone(), s.getEmail(),
                s.getAddress(), s.getGstNumber(), s.getCreatedAt());
    }
}
