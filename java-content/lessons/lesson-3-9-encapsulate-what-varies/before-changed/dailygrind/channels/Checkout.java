package dailygrind.channels;

/** Totals an order, adding the fee for the way the customer orders. */
public class Checkout {
    public long totalCents(Order order) {
        long fee = switch (order.channel()) {
            case "HERE" -> 0;
            case "TO_GO" -> 25L * order.drinks();
            case "DELIVERY" -> 299;
            case "CATERING" -> 500;
            default -> throw new IllegalArgumentException("Unknown channel: " + order.channel());
        };
        return order.drinksCents() + fee;
    }
}
