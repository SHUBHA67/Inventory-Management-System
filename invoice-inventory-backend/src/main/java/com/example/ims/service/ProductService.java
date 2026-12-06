package com.example.ims.service;

import java.util.List;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;

public interface ProductService {

    ProductDto.Response create(ProductDto.Request request);

    ProductDto.Response update(Long id, ProductDto.Request request);

    ProductDto.Response getById(Long id);

    PageResponse<ProductDto.Response> search(String search, Long categoryId, Pageable pageable);

    List<ProductDto.Response> listAll();

    void delete(Long id);
}
