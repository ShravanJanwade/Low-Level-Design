package dailygrind.sizes;

/** A small cup costs the base price. */
public final class SmallPricing implements SizePricing {
    @Override
    public long priceCents(long basePriceCents) {
        return basePriceCents;
    }
}
