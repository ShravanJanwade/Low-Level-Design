package dailygrind.board;

import java.util.List;
import java.util.function.Predicate;

/** The barista screen: today's orders, shown through whatever rule the caller passes in. */
public final class OrderBoard {
    private final List<Order> orders;

    public OrderBoard(List<Order> orders) {
        this.orders = List.copyOf(orders);
    }

    public List<Order> matching(Predicate<Order> rule) {
        return orders.stream().filter(rule).toList();
    }
}
