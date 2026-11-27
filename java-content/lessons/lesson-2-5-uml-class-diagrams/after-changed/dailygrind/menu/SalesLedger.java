package dailygrind.menu;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/** Counts sales per drink. It is the only class that knows how sales are stored. */
public final class SalesLedger {
    private final Map<Drink, Integer> counts = new HashMap<>();

    public void record(Drink drink) {
        counts.merge(Objects.requireNonNull(drink, "drink"), 1, Integer::sum);
    }

    public int total() {
        int total = 0;
        for (int count : counts.values()) {
            total += count;
        }
        return total;
    }

    public int soldOf(Drink drink) {
        return counts.getOrDefault(drink, 0);
    }
}
