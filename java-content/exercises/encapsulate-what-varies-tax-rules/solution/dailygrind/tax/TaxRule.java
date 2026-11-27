package dailygrind.tax;

/** One country's tax rule: how much tax a price carries, and what the customer pays. */
public interface TaxRule {
    /** The tax inside, or on top of, goods with this shelf price, in cents. */
    long taxCents(long shelfPriceCents);

    /** What the customer pays for goods with this shelf price, in cents. */
    long totalCents(long shelfPriceCents);

    /** The words before the amount on the receipt's tax line, such as "includes VAT 19%". */
    String label();
}
