package dailygrind.fulfillment;

import java.util.Objects;

/** A café order. Its fulfillment code says how it reaches the customer, such as "PICKUP". */
public record Order(int number, long subtotalCents, String fulfillment) {
    public Order {
        Objects.requireNonNull(fulfillment, "fulfillment");
    }
}
