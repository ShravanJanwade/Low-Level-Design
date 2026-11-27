package dailygrind.discounts;

/** Works out what the customer pays. */
public final class Checkout {
    public long totalCents(Order order) {
        return order.subtotalCents() - order.discount().savingsCents(order.subtotalCents());
    }
}
