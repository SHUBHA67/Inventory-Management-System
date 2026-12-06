package com.example.ims.dto;

import java.util.List;
import java.util.function.Function;

import org.springframework.data.domain.Page;

/** Simple, stable JSON shape for paginated lists (instead of exposing Spring's Page). */
public record PageResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean last) {

    public static <E, T> PageResponse<T> of(Page<E> page, Function<E, T> mapper) {
        List<T> content = page.getContent().stream().map(mapper).toList();
        return new PageResponse<>(content, page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages(), page.isLast());
    }
}
