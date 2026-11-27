package dailygrind.ordering;

import java.util.Objects;

/** The place order use case. Its one method reads top to bottom like the sequence diagram. */
public final class OrderService {
    private final Inventory inventory;
    private final PaymentGateway payments;
    private final KitchenScreen kitchen;
    private final TextOutbox texts;

    public OrderService(Inventory inventory, PaymentGateway payments, KitchenScreen kitchen, TextOutbox texts) {
        this.inventory = Objects.requireNonNull(inventory, "inventory");
        this.payments = Objects.requireNonNull(payments, "payments");
        this.kitchen = Objects.requireNonNull(kitchen, "kitchen");
        this.texts = Objects.requireNonNull(texts, "texts");
    }

    public String placeOrder(String customer, String drink, long cents) {
        if (!inventory.reserve(drink)) {
            return "Sorry, " + drink + " is sold out";
        }
        String receipt = payments.charge(customer, cents);
        kitchen.queue(drink, customer);
        texts.orderPlaced(customer, drink);
        return "Order placed: " + drink + " for " + customer + ", receipt " + receipt;
    }
}
