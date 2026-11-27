package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The barista's screen: paid orders waiting to be made, oldest first. */
public final class KitchenScreen implements OrderListener {
    private final List<String> queue = new ArrayList<>();

    @Override
    public void statusChanged(Order order, OrderStatus from, OrderStatus to) {
        String line = "#" + order.number() + " " + order.drink();
        if (to == OrderStatus.PAID) {
            queue.add(line);
        } else if (to == OrderStatus.READY) {
            queue.remove(line);
        }
    }

    /** The waiting orders, each shown as "#42 Latte". */
    public List<String> queue() {
        return List.copyOf(queue);
    }
}
