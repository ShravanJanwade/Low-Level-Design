package dailygrind.preorders;

import java.time.LocalTime;
import java.util.Objects;

/** A drink ordered ahead in the app, to be picked up at the counter at a set time. */
public record PreOrder(String id, String customer, String drink, LocalTime pickupAt) {
    public PreOrder {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(drink, "drink");
        Objects.requireNonNull(pickupAt, "pickupAt");
    }
}
