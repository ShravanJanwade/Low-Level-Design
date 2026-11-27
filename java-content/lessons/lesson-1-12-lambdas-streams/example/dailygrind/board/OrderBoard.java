package dailygrind.board;

import java.util.Comparator;
import java.util.List;
import java.util.SortedSet;
import java.util.TreeSet;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.stream.Collectors;

/** The barista screen: today's orders, shown through whatever rule the caller passes in. */
public final class OrderBoard {
    private final List<Order> orders;

    public OrderBoard(List<Order> orders) {
        this.orders = List.copyOf(orders);
    }

    public List<Order> matching(Predicate<Order> rule) {
        return orders.stream().filter(rule).toList();
    }

    public List<Order> sortedBy(Comparator<Order> comparator) {
        return orders.stream().sorted(comparator).toList();
    }

    public SortedSet<String> unpaidCustomers() {
        return orders.stream()
                .filter(order -> !order.paid())
                .map(Order::customer)
                .collect(Collectors.toCollection(TreeSet::new));
    }

    public void announce(Function<Order, String> format, Consumer<String> out) {
        orders.stream().map(format).forEach(out);
    }
}
