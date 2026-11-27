package dailygrind.sizes;

/** A large cup costs 80 cents more than a small. */
public final class LargePricing implements SizePricing {
    private static final long SURCHARGE_CENTS = 80;

    @Override
    public long priceCents(long basePriceCents) {
        return basePriceCents + SURCHARGE_CENTS;
    }
}
