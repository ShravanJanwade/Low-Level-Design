package dailygrind.catering;

import java.util.ArrayList;
import java.util.List;

/** A big order for an event: one cup per guest. */
public final class CateringOrder {
    private final List<Cup> cups = new ArrayList<>();

    public void add(String drink, String guest) {
        cups.add(new Cup(drink, Menu.priceOf(drink), Menu.iconOf(drink), Menu.caloriesOf(drink), guest));
    }

    public List<Cup> cups() {
        return List.copyOf(cups);
    }

    /** Bytes of icon data held by all the cups together. */
    public long iconBytes() {
        long bytes = 0;
        for (Cup cup : cups) {
            bytes += cup.iconBytes();
        }
        return bytes;
    }
}
