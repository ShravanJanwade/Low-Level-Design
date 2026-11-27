package dailygrind.intake;

import java.util.Collections;
import java.util.Set;

/** Checks catering orders. It copied the app's stock check and has no size limit. */
public final class CateringIntake {
    private static final int MAX_PER_ITEM = 4;

    private final Set<String> soldOut;

    public CateringIntake(Set<String> soldOut) {
        this.soldOut = Set.copyOf(soldOut);
    }

    public String accept(Order order) {
        for (String item : order.items()) {
            if (Collections.frequency(order.items(), item) > MAX_PER_ITEM) {
                return "#" + order.number() + " rejected: more than " + MAX_PER_ITEM + " of " + item;
            }
        }
        for (String item : order.items()) {
            if (soldOut.contains(item)) {
                return "#" + order.number() + " rejected: " + item + " is sold out";
            }
        }
        return "#" + order.number() + " sent to the kitchen";
    }
}
