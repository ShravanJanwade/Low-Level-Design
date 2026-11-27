package dailygrind.pickup;

import java.util.Objects;

/** Drinks the staff make for themselves, which wait behind every customer order. */
public final class StaffRoom {
    private final PickupQueue queue;

    public StaffRoom(PickupQueue queue) {
        this.queue = Objects.requireNonNull(queue, "queue");
    }

    public void placeOrder(String orderNumber) {
        queue.addStaffOrder(orderNumber);
    }
}
