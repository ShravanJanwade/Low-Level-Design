package dailygrind.board;

import java.util.Objects;

/** The manager's screen for changing what the board shows. */
public final class ManagerConsole {
    private final BoardSettings settings;

    public ManagerConsole(BoardSettings settings) {
        this.settings = Objects.requireNonNull(settings, "settings");
    }

    /** Switches the board to last orders, holding the settings' lock across both changes. */
    public void switchToLastOrders() {
        synchronized (settings) {
            settings.setTitle("Last orders");
            settings.setMaxOrders(5);
        }
    }
}
