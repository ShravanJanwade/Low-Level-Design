package dailygrind.pickup;

/** The till: every order placed here waits as a regular order. */
public class Till {
    private final PickupQueue queue;

    public Till(PickupQueue queue) {
        this.queue = queue;
    }

    public void placeOrder(String orderNumber) {
        queue.add(orderNumber, false, false);
    }
}
