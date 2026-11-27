package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** One café's till: it numbers its own orders and keeps today's list. */
public class Till {
    private final String cafe;
    private final List<Order> today = new ArrayList<>();
    private int nextTicket = 1;

    public Till(String cafe) {
        this.cafe = Objects.requireNonNull(cafe, "cafe");
    }

    public Order take(String drink) {
        Order order = new Order(nextTicket, drink);
        nextTicket++;
        today.add(order);
        return order;
    }

    public int ordersToday() {
        return today.size();
    }

    public String cafe() {
        return cafe;
    }
}
