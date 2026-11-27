package dailygrind.channels;

/** Totals an order. The fee comes from the channel; the adding up stays the same. */
public final class Checkout {
    public long totalCents(Order order) {
        return order.drinksCents() + order.channel().feeCents(order.drinks());
    }
}
