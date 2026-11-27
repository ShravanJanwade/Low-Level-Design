package dailygrind.pickup;

/** The mobile app: orders paid ahead skip the line. */
public class MobileApp {
    private final PickupQueue queue;

    public MobileApp(PickupQueue queue) {
        this.queue = queue;
    }

    public void placeOrder(String orderNumber) {
        queue.add(orderNumber, true, false);
    }
}
