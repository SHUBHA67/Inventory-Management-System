package com.example.ims.service;

import java.util.List;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.CustomerDto;

public interface CustomerService {

    CustomerDto.Response create(CustomerDto.Request request);

    CustomerDto.Response update(Long id, CustomerDto.Request request);

    CustomerDto.Response getById(Long id);

    PageResponse<CustomerDto.Response> search(String search, Pageable pageable);

    List<CustomerDto.Response> listAll();

    void delete(Long id);
}
