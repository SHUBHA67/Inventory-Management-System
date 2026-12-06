package com.example.ims.mapper;

import org.springframework.stereotype.Component;

import com.example.ims.dto.PaymentDto;
import com.example.ims.entity.Payment;

@Component
public class PaymentMapper {

    public PaymentDto.Response toResponse(Payment p) {
        return new PaymentDto.Response(
                p.getId(), p.getInvoice().getId(), p.getInvoice().getInvoiceNumber(),
                p.getAmount(), p.getPaymentDate(), p.getPaymentMethod(), p.getNotes(),
                p.getCreatedBy(), p.getCreatedAt());
    }
}
