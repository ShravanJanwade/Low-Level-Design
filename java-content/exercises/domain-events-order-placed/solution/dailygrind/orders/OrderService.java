package dailygrind.orders;

import java.util.Objects;

/** Takes orders at the till and announces each one. It knows nothing about who reacts. */
public final class OrderService {
    private final EventBus events;
    private int nextNumber = 1;

    public OrderService(EventBus events) {
        this.events = Objects.requireNonNull(events, "events");
    }

    /** Takes an order, publishes OrderPlaced, and returns the order's number, such as A1. */
    public String placeOrder(String customer, String drink) {
        requireText(customer, "customer");
        requireText(drink, "drink");
        String number = "A" + nextNumber++;
        events.publish(new OrderPlaced(number, customer, drink));
        return number;
    }

    private static void requireText(String value, String name) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(name + " must not be blank");
        }
    }
}
