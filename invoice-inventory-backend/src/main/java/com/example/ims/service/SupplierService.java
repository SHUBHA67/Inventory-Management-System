package com.example.ims.service;

import java.util.List;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.SupplierDto;

public interface SupplierService {

    SupplierDto.Response create(SupplierDto.Request request);

    SupplierDto.Response update(Long id, SupplierDto.Request request);

    SupplierDto.Response getById(Long id);

    PageResponse<SupplierDto.Response> search(String search, Pageable pageable);

    List<SupplierDto.Response> listAll();

    void delete(Long id);
}
