package com.example.ims.exception;

/** Thrown when a unique value already exists, e.g. duplicate SKU (HTTP 409). */
public class DuplicateResourceException extends RuntimeException {

    public DuplicateResourceException(String message) {
        super(message);
    }
}
