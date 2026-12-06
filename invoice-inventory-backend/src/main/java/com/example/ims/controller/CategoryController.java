package com.example.ims.controller;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.CategoryDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;
import com.example.ims.service.CategoryService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoryDto.Response create(@Valid @RequestBody CategoryDto.Request request) {
        return categoryService.create(request);
    }

    @PutMapping("/{id}")
    public CategoryDto.Response update(@PathVariable Long id, @Valid @RequestBody CategoryDto.Request request) {
        return categoryService.update(id, request);
    }

    @GetMapping("/{id}")
    public CategoryDto.Response get(@PathVariable Long id) {
        return categoryService.getById(id);
    }

    @GetMapping
    public PageResponse<CategoryDto.Response> search(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        return categoryService.search(search, pageable);
    }

    /** Un-paged list for dropdowns. */
    @GetMapping("/all")
    public List<CategoryDto.Response> all() {
        return categoryService.listAll();
    }

    @GetMapping("/{id}/products")
    public PageResponse<ProductDto.Response> products(
            @PathVariable Long id,
            @PageableDefault(size = 10, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        return categoryService.productsOf(id, pageable);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        categoryService.delete(id);
    }
}
