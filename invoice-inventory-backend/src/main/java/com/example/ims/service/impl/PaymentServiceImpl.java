package com.example.ims.service.impl;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.PaymentDto;
import com.example.ims.entity.Invoice;
import com.example.ims.entity.Payment;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.entity.enums.PaymentStatus;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.PaymentMapper;
import com.example.ims.repository.InvoiceRepository;
import com.example.ims.repository.PaymentRepository;
import com.example.ims.security.SecurityUtils;
import com.example.ims.service.PaymentService;
import com.example.ims.util.MoneyUtil;

import lombok.RequiredArgsConstructor;

/** Manual payment RECORDING only. No gateway, no online processing. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;
    private final PaymentMapper mapper;

    @Override
    @Transactional
    public PaymentDto.Response record(Long invoiceId, PaymentDto.Request r) {
        Invoice invoice = invoiceRepository.findByIdForUpdate(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", invoiceId));
        if (invoice.getInvoiceStatus() != InvoiceStatus.FINALIZED) {
            throw new BusinessException("Payments can only be recorded for FINALIZED invoices");
        }
        BigDecimal amount = MoneyUtil.round(r.amount());
        BigDecimal balance = invoice.getGrandTotal().subtract(invoice.getAmountPaid());
        if (amount.compareTo(balance) > 0) {
            throw new BusinessException("Payment of " + amount + " exceeds the outstanding balance of " + balance);
        }

        Payment payment = new Payment();
        payment.setInvoice(invoice);
        payment.setAmount(amount);
        payment.setPaymentDate(r.paymentDate() != null ? r.paymentDate() : LocalDate.now());
        payment.setPaymentMethod(r.paymentMethod());
        payment.setNotes(r.notes());
        payment.setCreatedBy(SecurityUtils.currentUsername());
        paymentRepository.save(payment);

        invoice.setAmountPaid(invoice.getAmountPaid().add(amount));
        refreshPaymentStatus(invoice);
        return mapper.toResponse(payment);
    }

    @Override
    public List<PaymentDto.Response> listByInvoice(Long invoiceId) {
        if (!invoiceRepository.existsById(invoiceId)) {
            throw new ResourceNotFoundException("Invoice", invoiceId);
        }
        return paymentRepository.findByInvoiceIdOrderByPaymentDateDescIdDesc(invoiceId)
                .stream().map(mapper::toResponse).toList();
    }

    @Override
    public PageResponse<PaymentDto.Response> listAll(Pageable pageable) {
        return PageResponse.of(paymentRepository.findAll(pageable), mapper::toResponse);
    }

    /** Removes a wrongly entered payment and recalculates the invoice balance/status. */
    @Override
    @Transactional
    public void delete(Long paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", paymentId));
        Invoice invoice = invoiceRepository.findByIdForUpdate(payment.getInvoice().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", payment.getInvoice().getId()));
        invoice.setAmountPaid(invoice.getAmountPaid().subtract(payment.getAmount()));
        refreshPaymentStatus(invoice);
        paymentRepository.delete(payment);
    }

    private void refreshPaymentStatus(Invoice invoice) {
        BigDecimal paid = invoice.getAmountPaid();
        if (paid.signum() <= 0) {
            invoice.setPaymentStatus(PaymentStatus.UNPAID);
        } else if (paid.compareTo(invoice.getGrandTotal()) >= 0) {
            invoice.setPaymentStatus(PaymentStatus.PAID);
        } else {
            invoice.setPaymentStatus(PaymentStatus.PARTIALLY_PAID);
        }
    }
}
