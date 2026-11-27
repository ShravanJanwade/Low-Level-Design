package dailygrind.orders;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/** The board above the counter: how many orders are in each status right now. */
public final class StatusBoard {
    public Map<OrderStatus, Integer> countByStatus(List<Order> orders) {
        Map<OrderStatus, Integer> counts = new EnumMap<>(OrderStatus.class);
        for (Order order : orders) {
            counts.merge(order.status(), 1, Integer::sum);
        }
        return counts;
    }
}
