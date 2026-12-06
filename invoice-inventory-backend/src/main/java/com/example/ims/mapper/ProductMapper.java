package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.ProductDto;
import com.example.ims.entity.Product;

@Component
public class ProductMapper {

    public ProductDto.Response toResponse(Product p) {
        return new ProductDto.Response(
                p.getId(), p.getName(), p.getSku(), p.getDescription(),
                p.getCategory().getId(), p.getCategory().getName(),
                p.getPurchasePrice(), p.getSellingPrice(), p.getTaxRate(),
                p.getQuantity(), p.getMinimumStock(),
                p.getQuantity() <= p.getMinimumStock(),
                p.getCreatedAt(), p.getUpdatedAt());
    }
}
