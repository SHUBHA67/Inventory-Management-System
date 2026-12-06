package com.example.ims.mapper;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.example.ims.dto.InvoiceDto;
import com.example.ims.entity.Invoice;
import com.example.ims.entity.InvoiceItem;
import com.example.ims.entity.enums.InvoiceStatus;

@Component
public class InvoiceMapper {

    public InvoiceDto.Response toResponse(Invoice i) {
        BigDecimal balance = i.getInvoiceStatus() == InvoiceStatus.CANCELLED
                ? BigDecimal.ZERO.setScale(2)
                : i.getGrandTotal().subtract(i.getAmountPaid());
        return new InvoiceDto.Response(
                i.getId(), i.getInvoiceNumber(),
                i.getCustomer().getId(), i.getCustomerName(), i.getCustomerAddress(), i.getCustomerGstNumber(),
                i.getInvoiceDate(), i.getSubtotal(), i.getDiscount(), i.getTaxAmount(),
                i.getCgstAmount(), i.getSgstAmount(), i.getIgstAmount(), i.getGrandTotal(),
                i.getAmountPaid(), balance, i.getPaymentStatus(), i.getInvoiceStatus(),
                i.isInterState(), i.getNotes(), i.getCancelReason(), i.getFinalizedAt(), i.getCancelledAt(),
                i.getItems().stream().map(this::toItem).toList(),
                i.getCreatedAt());
    }

    private InvoiceDto.ItemResponse toItem(InvoiceItem it) {
        return new InvoiceDto.ItemResponse(
                it.getId(), it.getProduct().getId(), it.getProductName(), it.getSku(),
                it.getQuantity(), it.getUnitPrice(), it.getTaxRate(),
                it.getDiscountAmount(), it.getTaxAmount(), it.getTotalAmount());
    }
}
