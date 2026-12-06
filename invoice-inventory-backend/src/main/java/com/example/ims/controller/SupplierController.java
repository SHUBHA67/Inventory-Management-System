package com.example.ims.controller;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.PurchaseDto;
import com.example.ims.dto.SupplierDto;
import com.example.ims.service.PurchaseService;
import com.example.ims.service.SupplierService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/suppliers")
@RequiredArgsConstructor
public class SupplierController {

    private final SupplierService supplierService;
    private final PurchaseService purchaseService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SupplierDto.Response create(@Valid @RequestBody SupplierDto.Request request) {
        return supplierService.create(request);
    }

    @PutMapping("/{id}")
    public SupplierDto.Response update(@PathVariable Long id, @Valid @RequestBody SupplierDto.Request request) {
        return supplierService.update(id, request);
    }

    @GetMapping("/{id}")
    public SupplierDto.Response get(@PathVariable Long id) {
        return supplierService.getById(id);
    }

    @GetMapping
    public PageResponse<SupplierDto.Response> search(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        return supplierService.search(search, pageable);
    }

    @GetMapping("/all")
    public List<SupplierDto.Response> all() {
        return supplierService.listAll();
    }

    @GetMapping("/{id}/purchases")
    public PageResponse<PurchaseDto.Response> purchaseHistory(
            @PathVariable Long id,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return purchaseService.listBySupplier(id, pageable);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        supplierService.delete(id);
    }
}
