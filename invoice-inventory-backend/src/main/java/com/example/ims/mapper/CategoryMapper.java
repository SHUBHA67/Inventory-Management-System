package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.CategoryDto;
import com.example.ims.entity.Category;

@Component
public class CategoryMapper {

    public CategoryDto.Response toResponse(Category c, long productCount) {
        return new CategoryDto.Response(c.getId(), c.getName(), c.getDescription(), productCount);
    }
}
