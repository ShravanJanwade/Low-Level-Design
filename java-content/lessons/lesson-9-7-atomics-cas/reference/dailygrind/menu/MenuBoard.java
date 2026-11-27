package dailygrind.menu;

import java.util.Objects;
import java.util.concurrent.atomic.AtomicReference;

/** The menu every till reads. Readers never wait; a change swaps in a whole new Menu. */
public final class MenuBoard {
    private final AtomicReference<Menu> current;

    public MenuBoard(Menu first) {
        this.current = new AtomicReference<>(Objects.requireNonNull(first, "first"));
    }

    /** The menu right now: one consistent version, read without a lock. */
    public Menu current() {
        return current.get();
    }

    /** Raises one price. If another change got in first, the function runs again on the new menu. */
    public Menu raise(String item, long cents) {
        return current.updateAndGet(menu -> menu.withPrice(item, menu.priceOf(item) + cents));
    }
}
