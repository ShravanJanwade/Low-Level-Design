package dailygrind.checkout;

import java.util.Objects;

/** One entry point for placing an order: stock, payment and the customer's message, in the right order. */
public final class CheckoutFacade {
    private final Inventory inventory;
    private final PaymentGateway payments;
    private final Notifier notifier;

    public CheckoutFacade(Inventory inventory, PaymentGateway payments, Notifier notifier) {
        this.inventory = Objects.requireNonNull(inventory, "inventory");
        this.payments = Objects.requireNonNull(payments, "payments");
        this.notifier = Objects.requireNonNull(notifier, "notifier");
    }

    /**
     * Reserves the item, charges the card and tells the customer. A sold-out item throws
     * OutOfStockException before any charge; a declined card puts the item back and rethrows.
     */
    public Receipt placeOrder(String customer, String item, long priceCents, String card) {
        inventory.reserve(item);
        String paymentId;
        try {
            paymentId = payments.charge(card, priceCents);
        } catch (PaymentDeclinedException e) {
            inventory.release(item);
            throw e;
        }
        notifier.send(customer, "your " + item + " is being made");
        return new Receipt(paymentId, item, priceCents);
    }
}
