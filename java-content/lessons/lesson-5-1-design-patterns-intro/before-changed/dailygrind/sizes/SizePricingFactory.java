package dailygrind.sizes;

/** Builds the pricing object for a size code. */
public final class SizePricingFactory {
    private SizePricingFactory() {}

    public static SizePricing create(String size) {
        return switch (size) {
            case "SMALL" -> new SmallPricing();
            case "MEDIUM" -> new MediumPricing();
            case "LARGE" -> new LargePricing();
            case "EXTRA_LARGE" -> new ExtraLargePricing();
            default -> throw new IllegalArgumentException("Unknown size: " + size);
        };
    }
}
