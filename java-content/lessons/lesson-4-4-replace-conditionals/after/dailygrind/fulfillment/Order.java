package dailygrind.fulfillment;

import java.util.Objects;

/** A café order and the way it reaches the customer. */
public record Order(int number, long subtotalCents, Fulfillment fulfillment) {
    public Order {
        Objects.requireNonNull(fulfillment, "fulfillment");
    }
}
