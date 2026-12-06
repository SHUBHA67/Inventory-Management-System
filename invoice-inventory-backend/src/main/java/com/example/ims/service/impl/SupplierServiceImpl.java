package com.example.ims.service.impl;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.SupplierDto;
import com.example.ims.entity.Supplier;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.SupplierMapper;
import com.example.ims.repository.PurchaseRepository;
import com.example.ims.repository.SupplierRepository;
import com.example.ims.service.SupplierService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SupplierServiceImpl implements SupplierService {

    private final SupplierRepository supplierRepository;
    private final PurchaseRepository purchaseRepository;
    private final SupplierMapper mapper;

    @Override
    @Transactional
    public SupplierDto.Response create(SupplierDto.Request r) {
        Supplier s = new Supplier();
        apply(s, r);
        return mapper.toResponse(supplierRepository.save(s));
    }

    @Override
    @Transactional
    public SupplierDto.Response update(Long id, SupplierDto.Request r) {
        Supplier s = find(id);
        apply(s, r);
        return mapper.toResponse(s);
    }

    @Override
    public SupplierDto.Response getById(Long id) {
        return mapper.toResponse(find(id));
    }

    @Override
    public PageResponse<SupplierDto.Response> search(String search, Pageable pageable) {
        String q = search == null ? "" : search.trim();
        return PageResponse.of(supplierRepository.search(q, pageable), mapper::toResponse);
    }

    @Override
    public List<SupplierDto.Response> listAll() {
        return supplierRepository.findAll(Sort.by("name")).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Supplier s = find(id);
        if (purchaseRepository.existsBySupplierId(id)) {
            throw new BusinessException("Supplier has purchase records and cannot be deleted");
        }
        supplierRepository.delete(s);
    }

    private Supplier find(Long id) {
        return supplierRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Supplier", id));
    }

    private void apply(Supplier s, SupplierDto.Request r) {
        s.setName(r.name().trim());
        s.setPhone(r.phone());
        s.setEmail(r.email());
        s.setAddress(r.address());
        s.setGstNumber(r.gstNumber() == null || r.gstNumber().isBlank() ? null : r.gstNumber().trim().toUpperCase());
    }
}
