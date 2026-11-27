package shoppingcart.discount;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import shoppingcart.model.LineItem;

/**
 * A coupon with an end: it saves exactly what the discount it wraps saves until the end instant,
 * and nothing from then on. It reads the time from the clock at every checkout.
 */
public final class Expiring implements Discount {
    private final Discount discount;
    private final Instant endsAt;
    private final Clock clock;

    public Expiring(Discount discount, Instant endsAt, Clock clock) {
        this.discount = Objects.requireNonNull(discount, "discount");
        this.endsAt = Objects.requireNonNull(endsAt, "endsAt");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        return clock.instant().isBefore(endsAt) ? discount.savingsOn(items) : List.of();
    }
}
