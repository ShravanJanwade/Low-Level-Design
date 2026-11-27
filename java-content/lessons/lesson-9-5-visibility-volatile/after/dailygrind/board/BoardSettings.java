package dailygrind.board;

import java.util.Objects;

/** What the pickup board shows. A record: its fields are final, so it is safe to share once built. */
public record BoardSettings(String title, int maxOrders) {
    public BoardSettings {
        Objects.requireNonNull(title, "title");
        if (maxOrders < 1) {
            throw new IllegalArgumentException("Show at least one order, not " + maxOrders);
        }
    }

    /** One frame of the board. */
    public String render() {
        return title + " (up to " + maxOrders + " orders)";
    }
}
