package dailygrind.pricing;

/** Prices an order. Every promotion's rule lives inside this one method. */
public class PriceCalculator {
    public long totalCents(long subtotalCents, String promo) {
        if (promo.equals("HAPPY_HOUR")) {
            return subtotalCents * 80 / 100;
        } else if (promo.equals("STUDENT")) {
            return Math.max(subtotalCents - 100, 0);
        } else if (promo.equals("WEEKEND")) {
            return subtotalCents * 85 / 100;
        }
        return subtotalCents;
    }
}
