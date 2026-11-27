package dailygrind.receipt;

/** Formats prices in cents as dollars for Daily Grind's printed receipts. */
public final class Receipt {
    private static final long CENTS_PER_DOLLAR = 100;

    public String line(String item, long cents) {
        if (cents < 0) {
            throw new IllegalArgumentException("cents must not be negative");
        }
        return item + " " + dollars(cents);
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / CENTS_PER_DOLLAR, cents % CENTS_PER_DOLLAR);
    }
}
