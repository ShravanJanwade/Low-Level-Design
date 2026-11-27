package dailygrind.discounts;

/** A discount on an order: how much it takes off, and how the receipt names it. */
public interface Discount {
    long savingsCents(long subtotalCents);

    String label();
}
