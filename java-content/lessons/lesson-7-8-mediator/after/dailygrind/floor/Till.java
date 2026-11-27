package dailygrind.floor;

import java.util.Objects;

/** The till where orders are rung up. It reports to the hub and knows no other device. */
public final class Till {
    private final FloorHub hub;
    private String pausedReason = "";

    public Till(FloorHub hub) {
        this.hub = Objects.requireNonNull(hub, "hub");
    }

    public String placeOrder(int number, String drink) {
        if (!pausedReason.isEmpty()) {
            return "#" + number + " refused: " + pausedReason;
        }
        hub.orderPlaced(number, drink);
        return "#" + number + " placed";
    }

    public void pauseOrders(String reason) {
        pausedReason = Objects.requireNonNull(reason, "reason");
    }
}
