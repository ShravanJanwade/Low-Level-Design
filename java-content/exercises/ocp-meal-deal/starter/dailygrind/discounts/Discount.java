package dailygrind.discounts;

/** One kind of discount. Checkout applies every discount it is given, whatever its class. */
public interface Discount {
    /** The name printed on the receipt, such as "staff". */
    String name();

    /** How much this discount takes off the order, in cents: 0 when it does not apply. */
    long amountOffCents(Order order);
}
