package com.example.ims.service;

import java.util.List;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.CategoryDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;

public interface CategoryService {

    CategoryDto.Response create(CategoryDto.Request request);

    CategoryDto.Response update(Long id, CategoryDto.Request request);

    CategoryDto.Response getById(Long id);

    PageResponse<CategoryDto.Response> search(String search, Pageable pageable);

    List<CategoryDto.Response> listAll();

    void delete(Long id);

    PageResponse<ProductDto.Response> productsOf(Long categoryId, Pageable pageable);
}
