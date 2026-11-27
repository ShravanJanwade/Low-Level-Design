package dailygrind.pricing;

/** Uses strategies, but still picks one with an if/else on promo codes. */
public final class Checkout {
    private final String promo;

    public Checkout(String promo) {
        this.promo = promo;
    }

    public long totalCents(long subtotalCents) {
        PricingStrategy pricing;
        if (promo.equals("HAPPY_HOUR")) {
            pricing = new HappyHourPricing();
        } else {
            pricing = new StudentPricing();
        }
        return pricing.apply(subtotalCents);
    }
}
