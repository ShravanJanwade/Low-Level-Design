package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** The café's register: takes orders and keeps today's list. */
public class Register {
    private final List<Order> today = new ArrayList<>();

    public Order take(String drink) {
        Order order = new Order(drink);
        today.add(order);
        return order;
    }

    public int ordersToday() {
        return today.size();
    }
}
