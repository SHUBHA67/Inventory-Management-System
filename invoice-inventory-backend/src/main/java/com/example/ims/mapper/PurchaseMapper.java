package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.PurchaseDto;
import com.example.ims.entity.Purchase;
import com.example.ims.entity.PurchaseItem;

@Component
public class PurchaseMapper {

    public PurchaseDto.Response toResponse(Purchase p) {
        return new PurchaseDto.Response(
                p.getId(), p.getPurchaseNumber(),
                p.getSupplier().getId(), p.getSupplier().getName(),
                p.getPurchaseDate(), p.getSubtotal(), p.getTaxAmount(), p.getTotalAmount(),
                p.getStatus(), p.getReceivedAt(), p.getNotes(),
                p.getItems().stream().map(this::toItem).toList(),
                p.getCreatedAt());
    }

    private PurchaseDto.ItemResponse toItem(PurchaseItem i) {
        return new PurchaseDto.ItemResponse(i.getId(), i.getProduct().getId(), i.getProductName(),
                i.getQuantity(), i.getUnitPrice(), i.getTaxRate(), i.getTaxAmount(), i.getTotalAmount());
    }
}
