package dailygrind.checkout;

/** One entry point for placing an order: stock, payment and the customer's message, in the right order. */
public final class CheckoutFacade {
    public CheckoutFacade(Inventory inventory, PaymentGateway payments, Notifier notifier) {
        throw new UnsupportedOperationException("Keep the inventory, payments and notifier in final fields");
    }

    /**
     * Reserves the item, charges the card and tells the customer. A sold-out item throws
     * OutOfStockException before any charge; a declined card puts the item back and rethrows.
     */
    public Receipt placeOrder(String customer, String item, long priceCents, String card) {
        throw new UnsupportedOperationException("Reserve the item, charge the card, then message the customer");
    }
}
