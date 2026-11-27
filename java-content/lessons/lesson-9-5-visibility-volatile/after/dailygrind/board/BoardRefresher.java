package dailygrind.board;

import java.util.Objects;

/** Draws the pickup board from an immutable settings object, swapped whole when it changes. */
public final class BoardRefresher {
    private BoardSettings settings;

    public BoardRefresher(BoardSettings settings) {
        this.settings = Objects.requireNonNull(settings, "settings");
    }

    /** Replaces the settings with a new object; nothing is changed in place. */
    public void apply(BoardSettings newSettings) {
        settings = Objects.requireNonNull(newSettings, "newSettings");
    }

    public String render() {
        return settings.render();
    }
}
