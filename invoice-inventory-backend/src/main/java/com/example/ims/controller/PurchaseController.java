package com.example.ims.controller;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.PurchaseDto;
import com.example.ims.entity.enums.PurchaseStatus;
import com.example.ims.service.PurchaseService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/purchases")
@RequiredArgsConstructor
public class PurchaseController {

    private final PurchaseService purchaseService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseDto.Response create(@Valid @RequestBody PurchaseDto.Request request) {
        return purchaseService.create(request);
    }

    @GetMapping("/{id}")
    public PurchaseDto.Response get(@PathVariable Long id) {
        return purchaseService.getById(id);
    }

    @GetMapping
    public PageResponse<PurchaseDto.Response> search(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long supplierId,
            @RequestParam(required = false) PurchaseStatus status,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return purchaseService.search(search, supplierId, status, pageable);
    }

    /** Marks the purchase as received and increases stock (only once). */
    @PostMapping("/{id}/receive")
    public PurchaseDto.Response receive(@PathVariable Long id) {
        return purchaseService.receive(id);
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public PurchaseDto.Response cancel(@PathVariable Long id) {
        return purchaseService.cancel(id);
    }
}
