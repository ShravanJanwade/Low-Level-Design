package dailygrind.pickup;

import java.util.Objects;

/** The till: every order placed here waits as a walk-in. */
public final class Till {
    private final PickupQueue queue;

    public Till(PickupQueue queue) {
        this.queue = Objects.requireNonNull(queue, "queue");
    }

    public void placeOrder(String orderNumber) {
        queue.addWalkIn(orderNumber);
    }
}
