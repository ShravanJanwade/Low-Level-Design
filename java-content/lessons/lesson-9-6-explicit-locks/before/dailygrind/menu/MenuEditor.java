package dailygrind.menu;

import java.util.Map;
import java.util.Objects;

/** The manager's screen for changing prices. */
public final class MenuEditor {
    private final Map<String, Long> prices; // guarded by synchronized (prices)

    public MenuEditor(Map<String, Long> prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    /** Changes several prices in one step, so no reader sees half of the change. */
    public void reprice(Map<String, Long> changes) {
        synchronized (prices) {
            prices.putAll(changes);
        }
    }
}
