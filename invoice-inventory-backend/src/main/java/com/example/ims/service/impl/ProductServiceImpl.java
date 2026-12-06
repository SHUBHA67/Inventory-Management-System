package com.example.ims.service.impl;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.example.ims.dto.PageResponse;
import com.example.ims.dto.ProductDto;
import com.example.ims.entity.Category;
import com.example.ims.entity.Product;
import com.example.ims.entity.enums.MovementType;
import com.example.ims.entity.enums.ReferenceType;
import com.example.ims.exception.BusinessException;
import com.example.ims.exception.DuplicateResourceException;
import com.example.ims.exception.ResourceNotFoundException;
import com.example.ims.mapper.ProductMapper;
import com.example.ims.repository.CategoryRepository;
import com.example.ims.repository.InvoiceItemRepository;
import com.example.ims.repository.ProductRepository;
import com.example.ims.repository.PurchaseItemRepository;
import com.example.ims.repository.StockMovementRepository;
import com.example.ims.service.ProductService;
import com.example.ims.service.StockService;
import com.example.ims.util.MoneyUtil;

import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final PurchaseItemRepository purchaseItemRepository;
    private final StockMovementRepository movementRepository;
    private final StockService stockService;
    private final ProductMapper mapper;

    @Override
    @Transactional
    public ProductDto.Response create(ProductDto.Request r) {
        Category category = findCategory(r.categoryId());
        String sku = normalizeSku(r.sku());
        if (productRepository.existsBySku(sku)) {
            throw new DuplicateResourceException("SKU already exists: " + sku);
        }
        Product p = new Product();
        apply(p, r, category, sku);
        p.setQuantity(0);
        p = productRepository.save(p);

        int opening = r.quantity() == null ? 0 : r.quantity();
        if (opening > 0) { // opening stock is recorded in the stock ledger like any other change
            stockService.move(p, MovementType.ADJUSTMENT_IN, opening, ReferenceType.ADJUSTMENT, null, "Opening stock");
        }
        return mapper.toResponse(p);
    }

    @Override
    @Transactional
    public ProductDto.Response update(Long id, ProductDto.Request r) {
        Product p = find(id);
        Category category = findCategory(r.categoryId());
        String sku = normalizeSku(r.sku());
        if (productRepository.existsBySkuAndIdNot(sku, id)) {
            throw new DuplicateResourceException("SKU already exists: " + sku);
        }
        apply(p, r, category, sku); // quantity is intentionally NOT changed here
        return mapper.toResponse(p);
    }

    @Override
    public ProductDto.Response getById(Long id) {
        return mapper.toResponse(find(id));
    }

    @Override
    public PageResponse<ProductDto.Response> search(String search, Long categoryId, Pageable pageable) {
        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (StringUtils.hasText(search)) {
                String like = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), like),
                        cb.like(cb.lower(root.get("sku")), like)));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return PageResponse.of(productRepository.findAll(spec, pageable), mapper::toResponse);
    }

    @Override
    public List<ProductDto.Response> listAll() {
        return productRepository.findAll(Sort.by("name")).stream().map(mapper::toResponse).toList();
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Product p = find(id);
        if (invoiceItemRepository.existsByProductId(id) || purchaseItemRepository.existsByProductId(id)) {
            throw new BusinessException("Product is used in invoices or purchases and cannot be deleted");
        }
        movementRepository.deleteByProductId(id); // only opening-stock/adjustment rows can exist here
        productRepository.delete(p);
    }

    private Product find(Long id) {
        return productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product", id));
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }

    private String normalizeSku(String sku) {
        return sku.trim().toUpperCase();
    }

    private void apply(Product p, ProductDto.Request r, Category category, String sku) {
        p.setName(r.name().trim());
        p.setSku(sku);
        p.setDescription(r.description());
        p.setCategory(category);
        p.setPurchasePrice(MoneyUtil.round(r.purchasePrice()));
        p.setSellingPrice(MoneyUtil.round(r.sellingPrice()));
        p.setTaxRate(r.taxRate() == null ? BigDecimal.valueOf(18).setScale(2) : r.taxRate().setScale(2));
        p.setMinimumStock(r.minimumStock() == null ? 5 : r.minimumStock());
    }
}
