package dailygrind.intake;

import java.util.Set;

/** Checks catering orders. It copied the app's stock check and has no size limit. */
public final class CateringIntake {
    private final Set<String> soldOut;

    public CateringIntake(Set<String> soldOut) {
        this.soldOut = Set.copyOf(soldOut);
    }

    public String accept(Order order) {
        for (String item : order.items()) {
            if (soldOut.contains(item)) {
                return "#" + order.number() + " rejected: " + item + " is sold out";
            }
        }
        return "#" + order.number() + " sent to the kitchen";
    }
}
