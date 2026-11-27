package dailygrind.orders;

import java.util.Objects;

/** The screen over the pickup counter. It only ever reads the waiting orders. */
public class PickupScreen {
    private final OrderStore store;

    public PickupScreen(OrderStore store) {
        this.store = Objects.requireNonNull(store, "store");
    }

    public String render() {
        return "Waiting: " + String.join(", ", store.waiting());
    }
}
