package dailygrind.tax;

/** Totals an order from the online shop and writes its tax line. Every country's rule is mixed in. */
public class Checkout {
    private final String countryCode;

    public Checkout(String countryCode) {
        this.countryCode = countryCode;
    }

    /** What the customer pays for goods with this shelf price, in cents. */
    public long totalCents(long shelfPriceCents) {
        return switch (countryCode) {
            case "DE", "UK" -> shelfPriceCents;
            case "US" -> shelfPriceCents + addedTax(shelfPriceCents, 625);
            default -> throw new IllegalArgumentException("No tax rule for " + countryCode);
        };
    }

    /** The receipt's tax line, such as "includes VAT 19%: 190 cents". */
    public String taxLine(long shelfPriceCents) {
        return switch (countryCode) {
            case "DE" -> "includes VAT 19%: " + includedTax(shelfPriceCents, 19) + " cents";
            case "UK" -> "includes VAT 20%: " + includedTax(shelfPriceCents, 20) + " cents";
            case "US" -> "sales tax 6.25%: " + addedTax(shelfPriceCents, 625) + " cents";
            default -> throw new IllegalArgumentException("No tax rule for " + countryCode);
        };
    }

    /** VAT already inside a price, rounded to the nearest cent. */
    private static long includedTax(long priceCents, int percent) {
        long divisor = 100L + percent;
        return (priceCents * percent + divisor / 2) / divisor;
    }

    /** Sales tax added on top of a price, in basis points (625 is 6.25%), rounded to the nearest cent. */
    private static long addedTax(long priceCents, int basisPoints) {
        return (priceCents * basisPoints + 5_000) / 10_000;
    }
}
