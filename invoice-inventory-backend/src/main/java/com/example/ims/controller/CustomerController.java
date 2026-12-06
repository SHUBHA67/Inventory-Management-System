package com.example.ims.controller;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.ims.dto.CustomerDto;
import com.example.ims.dto.InvoiceDto;
import com.example.ims.dto.PageResponse;
import com.example.ims.service.CustomerService;
import com.example.ims.service.InvoiceService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;
    private final InvoiceService invoiceService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerDto.Response create(@Valid @RequestBody CustomerDto.Request request) {
        return customerService.create(request);
    }

    @PutMapping("/{id}")
    public CustomerDto.Response update(@PathVariable Long id, @Valid @RequestBody CustomerDto.Request request) {
        return customerService.update(id, request);
    }

    @GetMapping("/{id}")
    public CustomerDto.Response get(@PathVariable Long id) {
        return customerService.getById(id);
    }

    @GetMapping
    public PageResponse<CustomerDto.Response> search(
            @RequestParam(required = false) String search,
            @PageableDefault(size = 10, sort = "name", direction = Sort.Direction.ASC) Pageable pageable) {
        return customerService.search(search, pageable);
    }

    @GetMapping("/all")
    public List<CustomerDto.Response> all() {
        return customerService.listAll();
    }

    /** A customer's purchase history = the invoices issued to them. */
    @GetMapping("/{id}/invoices")
    public PageResponse<InvoiceDto.Response> invoices(
            @PathVariable Long id,
            @PageableDefault(size = 10, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return invoiceService.listByCustomer(id, pageable);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        customerService.delete(id);
    }
}
