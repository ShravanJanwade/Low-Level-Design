package dailygrind.intake;

import java.util.Collections;
import java.util.Set;

/** Checks orders from the mobile app. Each rule is another if in one method. */
public final class MobileIntake {
    private static final int MAX_ITEMS = 6;
    private static final int MAX_PER_ITEM = 4;

    private final Set<String> soldOut;

    public MobileIntake(Set<String> soldOut) {
        this.soldOut = Set.copyOf(soldOut);
    }

    public String accept(Order order) {
        if (order.items().size() > MAX_ITEMS) {
            return "#" + order.number() + " rejected: more than " + MAX_ITEMS + " items";
        }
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
