package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The orders baristas still have to make: paid, but not ready yet. */
public class BaristaQueue {
    public List<Order> toMake(List<Order> orders) {
        List<Order> result = new ArrayList<>();
        for (Order order : orders) {
            if (order.status().equals("PAID") || order.status().equals("BREWING")) {
                result.add(order);
            }
        }
        return result;
    }
}
