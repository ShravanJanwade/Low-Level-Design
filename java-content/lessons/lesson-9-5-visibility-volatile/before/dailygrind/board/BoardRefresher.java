package dailygrind.board;

import java.util.Objects;

/** Draws the pickup board from the shared settings object. */
public final class BoardRefresher {
    private final BoardSettings settings;

    public BoardRefresher(BoardSettings settings) {
        this.settings = Objects.requireNonNull(settings, "settings");
    }

    /** One frame of the board, read field by field from the settings. */
    public String render() {
        return settings.getTitle() + " (up to " + settings.getMaxOrders() + " orders)";
    }
}
