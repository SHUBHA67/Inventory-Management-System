package com.example.ims.service.impl;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.CategoryDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;
import com.example.ims.entity.Category;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.DuplicateResourceException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.CategoryMapper;
import com.example.ims.repository.CategoryRepository;
import com.example.ims.repository.ProductRepository;
import com.example.ims.service.CategoryService;
import com.example.ims.service.ProductService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;
    private final CategoryMapper mapper;

    @Override
    @Transactional
    public CategoryDto.Response create(CategoryDto.Request r) {
        String name = r.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Category already exists: " + name);
        }
        Category c = new Category();
        c.setName(name);
        c.setDescription(r.description());
        return toResponse(categoryRepository.save(c));
    }

    @Override
    @Transactional
    public CategoryDto.Response update(Long id, CategoryDto.Request r) {
        Category c = find(id);
        String name = r.name().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new DuplicateResourceException("Category already exists: " + name);
        }
        c.setName(name);
        c.setDescription(r.description());
        return toResponse(c);
    }

    @Override
    public CategoryDto.Response getById(Long id) {
        return toResponse(find(id));
    }

    @Override
    public PageResponse<CategoryDto.Response> search(String search, Pageable pageable) {
        String q = search == null ? "" : search.trim();
        return PageResponse.of(categoryRepository.findByNameContainingIgnoreCase(q, pageable), this::toResponse);
    }

    @Override
    public List<CategoryDto.Response> listAll() {
        return categoryRepository.findAll(Sort.by("name")).stream().map(this::toResponse).toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Category c = find(id);
        if (productRepository.existsByCategoryId(id)) {
            throw new BusinessException("Category is in use by products and cannot be deleted");
        }
        categoryRepository.delete(c);
    }

    @Override
    public PageResponse<ProductDto.Response> productsOf(Long categoryId, Pageable pageable) {
        find(categoryId); // 404 if the category does not exist
        return productService.search(null, categoryId, pageable);
    }

    private Category find(Long id) {
        return categoryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }

    private CategoryDto.Response toResponse(Category c) {
        return mapper.toResponse(c, productRepository.countByCategoryId(c.getId()));
    }
}
