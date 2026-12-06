package com.example.ims.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Small helpers so every monetary calculation rounds the same way (2 decimals, HALF_UP). */
public final class MoneyUtil {

    private MoneyUtil() {
    }

    public static BigDecimal zero() {
        return BigDecimal.ZERO.setScale(2);
    }

    public static BigDecimal round(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    /** Null-safe: returns 0.00 when the value is null (e.g. SUM over zero rows). */
    public static BigDecimal nz(BigDecimal value) {
        return value == null ? BigDecimal.ZERO.setScale(2) : round(value);
    }

    /** amount * rate / 100, rounded to 2 decimals. */
    public static BigDecimal percentOf(BigDecimal amount, BigDecimal ratePercent) {
        return round(amount.multiply(ratePercent).divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP));
    }
}
