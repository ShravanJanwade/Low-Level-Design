package dailygrind.catering;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A big order for an event: one cup per guest, all sharing a few drink types. */
public final class CateringOrder {
    private final DrinkTypes types;
    private final List<Cup> cups = new ArrayList<>();

    public CateringOrder(DrinkTypes types) {
        this.types = Objects.requireNonNull(types, "types");
    }

    public void add(String drink, String guest) {
        cups.add(new Cup(types.of(drink), guest));
    }

    public List<Cup> cups() {
        return List.copyOf(cups);
    }

    public long totalCents() {
        long total = 0;
        for (Cup cup : cups) {
            total += cup.priceCents();
        }
        return total;
    }
}
