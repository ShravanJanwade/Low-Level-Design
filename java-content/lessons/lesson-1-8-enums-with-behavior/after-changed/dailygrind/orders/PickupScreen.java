package dailygrind.orders;

/** The screen above the counter. Each status brings its own label. */
public class PickupScreen {
    public String label(OrderStatus status) {
        return status.label();
    }
}
