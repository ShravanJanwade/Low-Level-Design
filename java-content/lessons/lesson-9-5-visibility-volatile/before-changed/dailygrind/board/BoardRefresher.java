package dailygrind.board;

import java.util.Objects;

/** Draws the pickup board from the shared settings object. */
public final class BoardRefresher {
    private final BoardSettings settings;

    public BoardRefresher(BoardSettings settings) {
        this.settings = Objects.requireNonNull(settings, "settings");
    }

    /** One frame, read under the settings' lock so a half-made change never shows. */
    public String render() {
        synchronized (settings) {
            return settings.getTitle() + " (up to " + settings.getMaxOrders() + " orders)";
        }
    }
}
