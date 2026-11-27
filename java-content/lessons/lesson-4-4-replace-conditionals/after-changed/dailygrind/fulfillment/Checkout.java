package dailygrind.fulfillment;

/** Totals an order: the subtotal plus whatever its fulfillment charges. */
public class Checkout {
    public long totalCents(Order order) {
        long subtotal = order.subtotalCents();
        return subtotal + order.fulfillment().feeCents(subtotal);
    }
}
