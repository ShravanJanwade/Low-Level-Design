package dailygrind.fulfillment;

/** Totals an order, adding a fee that depends on how it is fulfilled. */
public class Checkout {
    private static final int SERVICE_PERCENT = 10;
    private static final long DELIVERY_FEE_CENTS = 300;
    private static final long CURBSIDE_FEE_CENTS = 100;

    public long totalCents(Order order) {
        long subtotal = order.subtotalCents();
        String code = order.fulfillment();
        return switch (code) {
            case "PICKUP" -> subtotal;
            case "TABLE" -> subtotal + subtotal * SERVICE_PERCENT / 100;
            case "DELIVERY" -> subtotal + DELIVERY_FEE_CENTS;
            case "CURBSIDE" -> subtotal + CURBSIDE_FEE_CENTS;
            default -> throw new IllegalArgumentException("Unknown fulfillment: " + code);
        };
    }
}
