package dailygrind.orders;

import java.util.Objects;

/** Takes orders at the counter. It only ever places them. */
public class Till {
    private final OrderStore store;

    public Till(OrderStore store) {
        this.store = Objects.requireNonNull(store, "store");
    }

    public void order(String drink, long priceCents) {
        store.place(drink, priceCents);
    }
}
