package dailygrind.pickup;

/** Drinks the staff make for themselves, which wait behind every customer order. */
public class StaffRoom {
    private final PickupQueue queue;

    public StaffRoom(PickupQueue queue) {
        this.queue = queue;
    }

    public void placeOrder(String orderNumber) {
        queue.add(orderNumber, false, true);
    }
}
