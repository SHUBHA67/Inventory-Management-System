package com.example.ims.service;

import java.time.LocalDate;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.InventoryDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;
import com.example.ims.entity.enums.MovementType;

public interface InventoryService {

    InventoryDto.Summary summary();

    PageResponse<ProductDto.Response> lowStock(Pageable pageable);

    PageResponse<InventoryDto.MovementResponse> movements(Long productId, MovementType type,
                                                          LocalDate from, LocalDate to, Pageable pageable);

    InventoryDto.MovementResponse adjust(InventoryDto.AdjustmentRequest request);
}
