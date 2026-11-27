package dailygrind.desk;

import java.util.List;
import java.util.Objects;

/** Rings up drinks, asking the menu for each price. */
public final class Till {
    private final Menu menu;

    public Till(Menu menu) {
        this.menu = Objects.requireNonNull(menu, "menu");
    }

    public long totalCents(List<String> drinks) {
        long total = 0;
        for (String drink : drinks) {
            total += menu.priceOf(drink);
        }
        return total;
    }
}
