package dailygrind.discounts;

import java.util.Objects;

/** A promo code that takes a percentage off the subtotal, rounding down. */
public record PercentOff(String code, int percent) implements Discount {
    private static final int WHOLE = 100;

    public PercentOff {
        Objects.requireNonNull(code, "code");
        if (percent <= 0 || percent > WHOLE) {
            throw new IllegalArgumentException("percent must be between 1 and 100");
        }
    }

    @Override
    public long savingsCents(long subtotalCents) {
        return subtotalCents * percent / WHOLE;
    }

    @Override
    public String label() {
        return code + " (" + percent + "% off)";
    }
}
