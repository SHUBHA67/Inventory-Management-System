package com.example.ims.service;

import org.springframework.data.domain.Pageable;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.PurchaseDto;
import com.example.ims.entity.enums.PurchaseStatus;

public interface PurchaseService {

    PurchaseDto.Response create(PurchaseDto.Request request);

    PurchaseDto.Response getById(Long id);

    PageResponse<PurchaseDto.Response> search(String search, Long supplierId, PurchaseStatus status, Pageable pageable);

    PageResponse<PurchaseDto.Response> listBySupplier(Long supplierId, Pageable pageable);

    /** Marks the purchase RECEIVED and increases stock - exactly once. */
    PurchaseDto.Response receive(Long id);

    PurchaseDto.Response cancel(Long id);
}
