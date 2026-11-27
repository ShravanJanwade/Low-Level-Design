package dailygrind.discounts;

/** Stands in for a missing discount: it takes nothing off, and the receipt calls it none. */
public final class NoDiscount implements Discount {
    @Override
    public long savingsCents(long subtotalCents) {
        return 0;
    }

    @Override
    public String label() {
        return "none";
    }
}
