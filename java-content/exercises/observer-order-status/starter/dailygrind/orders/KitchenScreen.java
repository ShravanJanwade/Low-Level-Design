package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The barista's screen: paid orders waiting to be made, oldest first. */
public final class KitchenScreen implements OrderListener {
    private final List<String> queue = new ArrayList<>();

    @Override
    public void statusChanged(Order order, OrderStatus from, OrderStatus to) {
        throw new UnsupportedOperationException("Queue an order when it is paid, and drop it when it is ready");
    }

    /** The waiting orders, each shown as "#42 Latte". */
    public List<String> queue() {
        return List.copyOf(queue);
    }
}
