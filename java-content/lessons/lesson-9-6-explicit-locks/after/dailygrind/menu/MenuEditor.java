package dailygrind.menu;

import java.util.Map;
import java.util.Objects;

/** The manager's screen for changing prices. */
public final class MenuEditor {
    private final MenuPrices prices;

    public MenuEditor(MenuPrices prices) {
        this.prices = Objects.requireNonNull(prices, "prices");
    }

    /** Changes several prices in one step. */
    public void reprice(Map<String, Long> changes) {
        prices.reprice(changes);
    }
}
