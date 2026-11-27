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
        if (!inventory.reserve(drink)) {
            return OrderResult.OUT_OF_STOCK;
        }
        if (!payments.charge(customer, cents)) {
            inventory.release(drink);
            return OrderResult.PAYMENT_DECLINED;
        }
        kitchen.queue(drink, customer);
        notifier.orderPlaced(customer, drink);
        return OrderResult.PLACED;
    }
}
