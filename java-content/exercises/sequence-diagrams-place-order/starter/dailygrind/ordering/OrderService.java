package dailygrind.ordering;

import java.util.Objects;

/** The place order use case. placeOrder must send the messages from the sequence diagram, in order. */
public final class OrderService {
    private final Inventory inventory;
    private final PaymentGateway payments;
    private final Kitchen kitchen;
    private final Notifier notifier;

    public OrderService(Inventory inventory, PaymentGateway payments, Kitchen kitchen, Notifier notifier) {
        this.inventory = Objects.requireNonNull(inventory, "inventory");
        this.payments = Objects.requireNonNull(payments, "payments");
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
        this.notifier = Objects.requireNonNull(notifier, "notifier");
    }

    public OrderResult placeOrder(String customer, String drink, long cents) {
        throw new UnsupportedOperationException("Send the messages from the sequence diagram, in order");
    }
}
