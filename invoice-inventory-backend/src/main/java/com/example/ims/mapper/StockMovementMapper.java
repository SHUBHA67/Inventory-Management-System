package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.InventoryDto;
import com.example.ims.entity.StockMovement;

@Component
public class StockMovementMapper {

    public InventoryDto.MovementResponse toResponse(StockMovement m) {
        return new InventoryDto.MovementResponse(
                m.getId(), m.getProduct().getId(), m.getProduct().getName(), m.getProduct().getSku(),
                m.getMovementType(), m.getQuantityChange(), m.getBalanceAfter(),
                m.getReferenceType(), m.getReferenceId(), m.getReason(), m.getCreatedBy(), m.getCreatedAt());
    }
}
