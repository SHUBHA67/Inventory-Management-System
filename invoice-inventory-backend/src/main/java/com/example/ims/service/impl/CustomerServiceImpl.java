package com.example.ims.service.impl;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.CustomerDto;
import com.example.ims.entity.Customer;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.CustomerMapper;
import com.example.ims.repository.InvoiceRepository;
import com.example.ims.repository.CustomerRepository;
import com.example.ims.service.CustomerService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final InvoiceRepository invoiceRepository;
    private final CustomerMapper mapper;

    @Override
    @Transactional
    public CustomerDto.Response create(CustomerDto.Request r) {
        Customer c = new Customer();
        apply(c, r);
        return mapper.toResponse(customerRepository.save(c));
    }

    @Override
    @Transactional
    public CustomerDto.Response update(Long id, CustomerDto.Request r) {
        Customer c = find(id);
        apply(c, r);
        return mapper.toResponse(c);
    }

    @Override
    public CustomerDto.Response getById(Long id) {
        return mapper.toResponse(find(id));
    }

    @Override
    public PageResponse<CustomerDto.Response> search(String search, Pageable pageable) {
        String q = search == null ? "" : search.trim();
        return PageResponse.of(customerRepository.search(q, pageable), mapper::toResponse);
    }

    @Override
    public List<CustomerDto.Response> listAll() {
        return customerRepository.findAll(Sort.by("name")).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Customer c = find(id);
        if (invoiceRepository.existsByCustomerId(id)) {
            throw new BusinessException("Customer has invoices and cannot be deleted");
        }
        customerRepository.delete(c);
    }

    private Customer find(Long id) {
        return customerRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Customer", id));
    }

    private void apply(Customer c, CustomerDto.Request r) {
        c.setName(r.name().trim());
        c.setPhone(r.phone());
        c.setEmail(r.email());
        c.setAddress(r.address());
        c.setGstNumber(r.gstNumber() == null || r.gstNumber().isBlank() ? null : r.gstNumber().trim().toUpperCase());
    }
}
