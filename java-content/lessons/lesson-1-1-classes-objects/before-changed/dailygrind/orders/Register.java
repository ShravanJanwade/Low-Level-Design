package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** One café's register: takes orders and keeps today's list. */
public class Register {
    private final String cafe;
    private final List<Order> today = new ArrayList<>();

    public Register(String cafe) {
        this.cafe = Objects.requireNonNull(cafe, "cafe");
    }

    public Order take(String drink) {
        Order order = new Order(cafe, drink);
        today.add(order);
        return order;
    }

    public int ordersToday() {
        return today.size();
    }
}
