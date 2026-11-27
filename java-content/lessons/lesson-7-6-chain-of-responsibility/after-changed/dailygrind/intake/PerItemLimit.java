package dailygrind.intake;

import java.util.Collections;

/** Rejects orders with too many of any one item, so one order cannot empty the pastry case. */
public final class PerItemLimit extends OrderHandler {
    private final int maxPerItem;

    public PerItemLimit(int maxPerItem) {
        this.maxPerItem = maxPerItem;
    }

    @Override
    public String handle(Order order) {
        for (String item : order.items()) {
            if (Collections.frequency(order.items(), item) > maxPerItem) {
                return "#" + order.number() + " rejected: more than " + maxPerItem + " of " + item;
            }
        }
        return passOn(order);
    }
}
