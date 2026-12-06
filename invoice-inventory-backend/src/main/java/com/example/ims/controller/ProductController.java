package com.example.ims.controller;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;
import com.example.ims.service.ProductService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDto.Response create(@Valid @RequestBody ProductDto.Request request) {
        return productService.create(request);
    }

    @PutMapping("/{id}")
    public ProductDto.Response update(@PathVariable Long id, @Valid @RequestBody ProductDto.Request request) {
        return productService.update(id, request);
    }

    @GetMapping("/{id}")
    public ProductDto.Response get(@PathVariable Long id) {
        return productService.getById(id);
    }

    /** GET /api/products?search=pen&categoryId=2&page=0&size=10&sort=name,asc */
    @GetMapping
    public PageResponse<ProductDto.Response> search(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long categoryId,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return productService.search(search, categoryId, pageable);
    }

    /** Un-paged list for dropdowns (e.g. choosing products on an invoice). */
    @GetMapping("/all")
    public List<ProductDto.Response> all() {
        return productService.listAll();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        productService.delete(id);
    }
}
