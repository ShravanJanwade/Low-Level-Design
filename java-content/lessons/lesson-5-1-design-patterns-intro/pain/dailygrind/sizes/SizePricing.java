package dailygrind.sizes;

/** How one cup size changes a drink's price. */
public interface SizePricing {
    long priceCents(long basePriceCents);
}
