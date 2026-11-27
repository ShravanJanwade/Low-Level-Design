package dailygrind.orders;

import java.util.Objects;

/** The end-of-day report. It only ever reads the day's numbers. */
public class BackOffice {
    private final OrderStore store;

    public BackOffice(OrderStore store) {
        this.store = Objects.requireNonNull(store, "store");
    }

    public String dailyReport() {
        return "Takings: " + store.takingsCents() + " cents from " + store.orderCount() + " orders";
    }
}
