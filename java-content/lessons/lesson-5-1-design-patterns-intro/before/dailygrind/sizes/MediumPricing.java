package dailygrind.sizes;

/** A medium cup costs 50 cents more than a small. */
public final class MediumPricing implements SizePricing {
    private static final long SURCHARGE_CENTS = 50;

    @Override
    public long priceCents(long basePriceCents) {
        return basePriceCents + SURCHARGE_CENTS;
    }
}
