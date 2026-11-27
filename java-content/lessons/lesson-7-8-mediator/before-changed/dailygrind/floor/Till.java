package dailygrind.floor;

import java.util.Objects;

/** The till where orders are rung up. It tells the barista screen about every order directly. */
public final class Till {
    private final BaristaScreen screen;
    private final CustomerApp app;
    private String pausedReason = "";

    public Till(BaristaScreen screen, CustomerApp app) {
        this.screen = Objects.requireNonNull(screen, "screen");
        this.app = Objects.requireNonNull(app, "app");
    }

    public String placeOrder(int number, String drink) {
        if (!pausedReason.isEmpty()) {
            return "#" + number + " refused: " + pausedReason;
        }
        screen.queue(number, drink);
        app.ordered(number);
        return "#" + number + " placed";
    }

    public void pauseOrders(String reason) {
        pausedReason = Objects.requireNonNull(reason, "reason");
    }
}
