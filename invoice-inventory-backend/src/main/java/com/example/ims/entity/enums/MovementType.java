package com.example.ims.entity.enums;

public enum MovementType {
    PURCHASE_IN(true),
    SALE_OUT(false),
    CANCEL_RESTORE(true),
    ADJUSTMENT_IN(true),
    ADJUSTMENT_OUT(false);

    private final boolean incoming;

    MovementType(boolean incoming) {
        this.incoming = incoming;
    }

    /** true = stock increases, false = stock decreases. */
    public boolean isIncoming() {
        return incoming;
    }
}
