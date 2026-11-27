package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The orders baristas still have to make. The status decides which those are. */
public class BaristaQueue {
    public List<Order> toMake(List<Order> orders) {
        List<Order> result = new ArrayList<>();
        for (Order order : orders) {
            if (order.status().needsBarista()) {
                result.add(order);
            }
        }
        return result;
    }
}
