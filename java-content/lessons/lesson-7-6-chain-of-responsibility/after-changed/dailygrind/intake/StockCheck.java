package dailygrind.intake;

import java.util.Set;

/** Rejects orders that ask for anything sold out. */
public final class StockCheck extends OrderHandler {
    private final Set<String> soldOut;

    public StockCheck(Set<String> soldOut) {
        this.soldOut = Set.copyOf(soldOut);
    }

    @Override
    public String handle(Order order) {
        for (String item : order.items()) {
            if (soldOut.contains(item)) {
                return "#" + order.number() + " rejected: " + item + " is sold out";
            }
        }
        return passOn(order);
    }
}
