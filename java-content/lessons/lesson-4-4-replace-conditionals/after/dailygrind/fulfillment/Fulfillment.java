package dailygrind.fulfillment;

/** How an order reaches the customer. Each way of fulfilling an order answers for itself. */
public interface Fulfillment {
    /** The fee added to the subtotal, in cents. */
    long feeCents(long subtotalCents);

    /** Minutes until the order is ready. */
    int prepMinutes();

    /** The label printed on the barista's ticket. */
    String label();
}
