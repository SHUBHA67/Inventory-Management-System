package com.example.ims.service.impl;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.ims.entity.Invoice;
import com.example.ims.entity.InvoiceItem;
import com.example.ims.entity.enums.InvoiceStatus;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.repository.InvoiceRepository;
import com.example.ims.service.InvoicePdfService;
import com.lowagie.text.Document;
import com.lowagie.text.Element;
import com.lowagie.text.Font;
import com.lowagie.text.FontFactory;
import com.lowagie.text.PageSize;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.Rectangle;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;

import lombok.RequiredArgsConstructor;

/**
 * Builds a professional A4 PDF invoice with OpenPDF.
 * Note: the built-in PDF fonts cannot draw the rupee symbol, so amounts are prefixed with "Rs.".
 */
@Service
@RequiredArgsConstructor
public class InvoicePdfServiceImpl implements InvoicePdfService {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.ENGLISH);
    private static final Color HEADER_BG = new Color(33, 37, 41);
    private static final Color LIGHT_BG = new Color(241, 243, 245);

    private static final Font TITLE = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, new Color(33, 37, 41));
    private static final Font BOLD = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
    private static final Font NORMAL = FontFactory.getFont(FontFactory.HELVETICA, 10);
    private static final Font SMALL = FontFactory.getFont(FontFactory.HELVETICA, 8, Color.GRAY);
    private static final Font HEAD = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
    private static final Font RED = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, Color.RED);

    private final InvoiceRepository invoiceRepository;

    @Value("${app.company.name}")
    private String companyName;
    @Value("${app.company.address}")
    private String companyAddress;
    @Value("${app.company.phone}")
    private String companyPhone;
    @Value("${app.company.gstin}")
    private String companyGstin;

    @Override
    @Transactional(readOnly = true)
    public PdfDocument generate(Long invoiceId) {
        Invoice inv = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", invoiceId));

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(doc, out);
            doc.open();

            addHeader(doc, inv);
            addBillTo(doc, inv);
            addItems(doc, inv);
            addTotals(doc, inv);
            addFooter(doc, inv);

            doc.close();
            return new PdfDocument(inv.getInvoiceNumber() + ".pdf", out.toByteArray());
        } catch (Exception e) {
            throw new BusinessException("Could not generate the PDF: " + e.getMessage());
        }
    }

    // ------------------------------------------------------------------ sections
    private void addHeader(Document doc, Invoice inv) throws Exception {
        PdfPTable t = new PdfPTable(2);
        t.setWidthPercentage(100);
        t.setWidths(new float[]{60, 40});

        PdfPCell left = noBorder();
        left.addElement(new Paragraph(companyName, TITLE));
        left.addElement(new Paragraph(companyAddress, NORMAL));
        left.addElement(new Paragraph("Phone: " + companyPhone, NORMAL));
        left.addElement(new Paragraph("GSTIN: " + companyGstin, NORMAL));
        t.addCell(left);

        PdfPCell right = noBorder();
        Paragraph label = new Paragraph("TAX INVOICE", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16));
        label.setAlignment(Element.ALIGN_RIGHT);
        right.addElement(label);
        right.addElement(rightText("Invoice No: " + inv.getInvoiceNumber(), BOLD));
        right.addElement(rightText("Date: " + inv.getInvoiceDate().format(DATE), NORMAL));
        right.addElement(rightText("Payment: " + inv.getPaymentStatus().name().replace('_', ' '), NORMAL));
        if (inv.getInvoiceStatus() == InvoiceStatus.CANCELLED) {
            right.addElement(rightText("*** CANCELLED ***", RED));
        } else if (inv.getInvoiceStatus() == InvoiceStatus.DRAFT) {
            right.addElement(rightText("*** DRAFT ***", RED));
        }
        t.addCell(right);

        doc.add(t);
        doc.add(new Paragraph(" "));
    }

    private void addBillTo(Document doc, Invoice inv) throws Exception {
        PdfPTable t = new PdfPTable(1);
        t.setWidthPercentage(100);
        PdfPCell c = new PdfPCell();
        c.setBackgroundColor(LIGHT_BG);
        c.setBorder(Rectangle.NO_BORDER);
        c.setPadding(8);
        c.addElement(new Paragraph("BILL TO", SMALL));
        c.addElement(new Paragraph(inv.getCustomerName(), BOLD));
        if (notBlank(inv.getCustomerAddress())) {
            c.addElement(new Paragraph(inv.getCustomerAddress(), NORMAL));
        }
        if (notBlank(inv.getCustomerGstNumber())) {
            c.addElement(new Paragraph("GSTIN: " + inv.getCustomerGstNumber(), NORMAL));
        }
        t.addCell(c);
        doc.add(t);
        doc.add(new Paragraph(" "));
    }

    private void addItems(Document doc, Invoice inv) throws Exception {
        PdfPTable t = new PdfPTable(8);
        t.setWidthPercentage(100);
        t.setWidths(new float[]{4, 28, 7, 12, 11, 8, 11, 14});
        t.setHeaderRows(1);

        for (String h : new String[]{"#", "Item", "Qty", "Rate", "Discount", "GST %", "GST Amt", "Amount"}) {
            PdfPCell c = new PdfPCell(new Phrase(h, HEAD));
            c.setBackgroundColor(HEADER_BG);
            c.setPadding(5);
            c.setHorizontalAlignment("Item".equals(h) || "#".equals(h) ? Element.ALIGN_LEFT : Element.ALIGN_RIGHT);
            t.addCell(c);
        }

        int n = 1;
        for (InvoiceItem it : inv.getItems()) {
            t.addCell(cell(String.valueOf(n++), Element.ALIGN_LEFT));
            t.addCell(cell(it.getProductName() + "\nSKU: " + it.getSku(), Element.ALIGN_LEFT));
            t.addCell(cell(String.valueOf(it.getQuantity()), Element.ALIGN_RIGHT));
            t.addCell(cell(money(it.getUnitPrice()), Element.ALIGN_RIGHT));
            t.addCell(cell(money(it.getDiscountAmount()), Element.ALIGN_RIGHT));
            t.addCell(cell(it.getTaxRate().stripTrailingZeros().toPlainString() + "%", Element.ALIGN_RIGHT));
            t.addCell(cell(money(it.getTaxAmount()), Element.ALIGN_RIGHT));
            t.addCell(cell(money(it.getTotalAmount()), Element.ALIGN_RIGHT));
        }
        doc.add(t);
        doc.add(new Paragraph(" "));
    }

    private void addTotals(Document doc, Invoice inv) throws Exception {
        PdfPTable t = new PdfPTable(2);
        t.setWidthPercentage(45);
        t.setHorizontalAlignment(Element.ALIGN_RIGHT);

        totalRow(t, "Subtotal", money(inv.getSubtotal()), false);
        totalRow(t, "Discount", "- " + money(inv.getDiscount()), false);
        if (inv.isInterState()) {
            totalRow(t, "IGST", money(inv.getIgstAmount()), false);
        } else {
            totalRow(t, "CGST", money(inv.getCgstAmount()), false);
            totalRow(t, "SGST", money(inv.getSgstAmount()), false);
        }
        totalRow(t, "GRAND TOTAL", money(inv.getGrandTotal()), true);
        totalRow(t, "Amount Paid", money(inv.getAmountPaid()), false);
        totalRow(t, "Balance Due", money(inv.getGrandTotal().subtract(inv.getAmountPaid())), true);
        doc.add(t);
    }

    private void addFooter(Document doc, Invoice inv) throws Exception {
        doc.add(new Paragraph(" "));
        if (notBlank(inv.getNotes())) {
            doc.add(new Paragraph("Notes: " + inv.getNotes(), NORMAL));
        }
        if (inv.getInvoiceStatus() == InvoiceStatus.CANCELLED && notBlank(inv.getCancelReason())) {
            doc.add(new Paragraph("Cancellation reason: " + inv.getCancelReason(), NORMAL));
        }
        Paragraph foot = new Paragraph("This is a computer-generated invoice and does not require a signature.", SMALL);
        foot.setSpacingBefore(20);
        foot.setAlignment(Element.ALIGN_CENTER);
        doc.add(foot);
    }

    // ------------------------------------------------------------------- helpers
    private PdfPCell noBorder() {
        PdfPCell c = new PdfPCell();
        c.setBorder(Rectangle.NO_BORDER);
        return c;
    }

    private Paragraph rightText(String text, Font font) {
        Paragraph p = new Paragraph(text, font);
        p.setAlignment(Element.ALIGN_RIGHT);
        return p;
    }

    private PdfPCell cell(String text, int align) {
        PdfPCell c = new PdfPCell(new Phrase(text, NORMAL));
        c.setPadding(5);
        c.setHorizontalAlignment(align);
        c.setBorderColor(Color.LIGHT_GRAY);
        return c;
    }

    private void totalRow(PdfPTable t, String label, String value, boolean bold) {
        Font f = bold ? BOLD : NORMAL;
        PdfPCell l = new PdfPCell(new Phrase(label, f));
        PdfPCell v = new PdfPCell(new Phrase(value, f));
        for (PdfPCell c : new PdfPCell[]{l, v}) {
            c.setBorder(Rectangle.BOTTOM);
            c.setBorderColor(Color.LIGHT_GRAY);
            c.setPadding(4);
            if (bold) {
                c.setBackgroundColor(LIGHT_BG);
            }
        }
        v.setHorizontalAlignment(Element.ALIGN_RIGHT);
        t.addCell(l);
        t.addCell(v);
    }

    private String money(BigDecimal v) {
        return "Rs. " + String.format(Locale.US, "%,.2f", v);
    }

    private boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }
}
