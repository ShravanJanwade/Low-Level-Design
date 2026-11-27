package dailygrind.board;

import java.util.Objects;

/** Draws the pickup board from an immutable settings object, swapped whole when it changes. */
public final class BoardRefresher {
    private volatile BoardSettings settings;

    public BoardRefresher(BoardSettings settings) {
        this.settings = Objects.requireNonNull(settings, "settings");
    }

    /** Replaces the settings; the volatile write makes the new object visible to every thread. */
    public void apply(BoardSettings newSettings) {
        settings = Objects.requireNonNull(newSettings, "newSettings");
    }

    public String render() {
        return settings.render();
    }
}
