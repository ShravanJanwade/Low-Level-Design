package dailygrind.pricing;

/** A discount made by name, percentOff(10) or centsOff(100), never by a bare boolean. */
public final class Discount {
    private final long amount;
    private final boolean percent;

    private Discount(long amount, boolean percent) {
        if (amount < 0) {
            throw new IllegalArgumentException("A discount cannot be negative");
        }
        this.amount = amount;
        this.percent = percent;
    }

    public static Discount percentOff(long percent) {
        if (percent > 100) {
            throw new IllegalArgumentException("At most 100% off");
        }
        return new Discount(percent, true);
    }

    public static Discount centsOff(long cents) {
        return new Discount(cents, false);
    }

    public long applyTo(long priceCents) {
        long off = percent ? priceCents * amount / 100 : amount;
        return Math.max(priceCents - off, 0);
    }
}
