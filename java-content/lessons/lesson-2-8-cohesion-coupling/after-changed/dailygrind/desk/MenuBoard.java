package dailygrind.desk;

import java.util.List;
import java.util.Objects;

/** The board above the counter: every drink and its price, in name order. */
public final class MenuBoard {
    private final Menu menu;

    public MenuBoard(Menu menu) {
        this.menu = Objects.requireNonNull(menu, "menu");
    }

    public List<String> lines() {
        return menu.drinks().stream().map(drink -> drink + " " + menu.priceOf(drink)).toList();
    }
}
