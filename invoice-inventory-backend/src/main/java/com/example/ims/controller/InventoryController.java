package com.example.ims.controller;

import java.time.LocalDate;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.InventoryDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.service.InventoryService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping("/summary")
    public InventoryDto.Summary summary() {
        return inventoryService.summary();
    }

    @GetMapping("/low-stock")
    public PageResponse<ProductDto.Response> lowStock(
            @PageableDefault(size = 10, sort = "quantity", direction = Sort.Direction.ASC) Pageable pageable) {
        return inventoryService.lowStock(pageable);
    }

    /** Stock history. Filters: productId, type, from, to (yyyy-MM-dd). */
    @GetMapping("/movements")
    public PageResponse<InventoryDto.MovementResponse> movements(
            @RequestParam(required = false) Long productId,
            @RequestParam(required = false) MovementType type,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return inventoryService.movements(productId, type, from, to, pageable);
    }

    @GetMapping("/products/{productId}/movements")
    public PageResponse<InventoryDto.MovementResponse> productMovements(
            @PathVariable Long productId,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return inventoryService.movements(productId, null, null, null, pageable);
    }

    @PostMapping("/adjustments")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public InventoryDto.MovementResponse adjust(@Valid @RequestBody InventoryDto.AdjustmentRequest request) {
        return inventoryService.adjust(request);
    }
}
