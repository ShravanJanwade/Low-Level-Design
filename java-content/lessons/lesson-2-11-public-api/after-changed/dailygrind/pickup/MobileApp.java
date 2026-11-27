package dailygrind.pickup;

import java.util.Objects;

/** The mobile app: orders paid ahead skip the line. */
public final class MobileApp {
    private final PickupQueue queue;

    public MobileApp(PickupQueue queue) {
        this.queue = Objects.requireNonNull(queue, "queue");
    }

    public void placeOrder(String orderNumber) {
        queue.addPreOrder(orderNumber);
    }
}
