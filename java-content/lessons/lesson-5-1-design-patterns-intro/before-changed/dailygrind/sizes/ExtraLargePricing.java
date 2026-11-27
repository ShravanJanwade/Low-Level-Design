package dailygrind.sizes;

/** An extra-large cup costs 120 cents more than a small. */
public final class ExtraLargePricing implements SizePricing {
    private static final long SURCHARGE_CENTS = 120;

    @Override
    public long priceCents(long basePriceCents) {
        return basePriceCents + SURCHARGE_CENTS;
    }
}
