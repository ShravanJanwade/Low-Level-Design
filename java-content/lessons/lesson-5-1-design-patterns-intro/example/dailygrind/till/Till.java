package dailygrind.till;

import java.util.Objects;

/** Prices one drink: the size adds its surcharge, then the promotion applies. */
public final class Till {
    private final Promotion promotion;

    public Till(Promotion promotion) {
        this.promotion = Objects.requireNonNull(promotion, "promotion");
    }

    public long priceCents(long basePriceCents, CupSize size) {
        Objects.requireNonNull(size, "size");
        return promotion.apply(size.priceCents(basePriceCents));
    }
}
