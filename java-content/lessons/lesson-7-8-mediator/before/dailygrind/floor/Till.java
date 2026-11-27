package dailygrind.floor;

import java.util.Objects;

/** The till where orders are rung up. It tells the barista screen about every order directly. */
public final class Till {
    private final BaristaScreen screen;
    private String pausedReason = "";

    public Till(BaristaScreen screen) {
        this.screen = Objects.requireNonNull(screen, "screen");
    }

    public String placeOrder(int number, String drink) {
        if (!pausedReason.isEmpty()) {
            return "#" + number + " refused: " + pausedReason;
        }
        screen.queue(number, drink);
        return "#" + number + " placed";
    }

    public void pauseOrders(String reason) {
        pausedReason = Objects.requireNonNull(reason, "reason");
    }
}
