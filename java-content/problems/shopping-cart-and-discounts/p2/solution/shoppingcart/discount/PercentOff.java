package shoppingcart.discount;

import java.util.List;
import java.util.Objects;
import shoppingcart.model.LineItem;
import shoppingcart.spec.ProductSpec;

/** A percentage off the matching items, once they come to at least a threshold. */
public final class PercentOff implements Discount {
    private final String name;
    private final int percent;
    private final long thresholdCents;
    private final ProductSpec appliesTo;

    public PercentOff(String name, int percent, long thresholdCents, ProductSpec appliesTo) {
        this.name = Objects.requireNonNull(name, "name");
        this.appliesTo = Objects.requireNonNull(appliesTo, "appliesTo");
        if (percent < 1 || percent > 100) {
            throw new IllegalArgumentException("A percentage must be from 1 to 100, got " + percent);
        }
        if (thresholdCents < 0) {
            throw new IllegalArgumentException("A threshold cannot be negative, got " + thresholdCents);
        }
        this.percent = percent;
        this.thresholdCents = thresholdCents;
    }

    @Override
    public List<Saving> savingsOn(List<LineItem> items) {
        long matching = 0;
        for (LineItem item : items) {
            if (appliesTo.isSatisfiedBy(item.product())) {
                matching = Math.addExact(matching, item.totalCents());
            }
        }
        if (matching == 0 || matching < thresholdCents) {
            return List.of();
        }
        long cents = Math.addExact(Math.multiplyExact(matching, (long) percent), 50) / 100; // half up, to the cent
        return cents == 0 ? List.of() : List.of(new Saving(name, cents));
    }
}
