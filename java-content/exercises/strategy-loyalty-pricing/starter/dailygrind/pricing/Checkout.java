package dailygrind.pricing;

import java.util.Objects;

/** Totals an order with whichever pricing rule it was given. */
public final class Checkout {
    private final PricingStrategy pricing;

    public Checkout(PricingStrategy pricing) {
        this.pricing = Objects.requireNonNull(pricing, "pricing");
    }

    public long totalCents(long subtotalCents) {
        if (subtotalCents < 0) {
            throw new IllegalArgumentException("subtotal must not be negative");
        }
        return pricing.apply(subtotalCents);
    }
}
