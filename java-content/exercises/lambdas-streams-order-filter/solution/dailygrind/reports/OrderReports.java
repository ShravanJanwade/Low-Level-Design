package dailygrind.reports;

import java.util.Comparator;
import java.util.List;

/** The manager's end-of-day reports, written with lambdas, method references and streams. */
public final class OrderReports {
    private static final Comparator<Order> BIGGEST_FIRST =
            Comparator.comparingLong(Order::totalCents).reversed();

    private final List<Order> orders;

    public OrderReports(List<Order> orders) {
        this.orders = List.copyOf(orders);
    }

    /** Every order, the biggest total first. Orders with equal totals keep their original order. */
    public List<Order> biggestFirst() {
        return orders.stream().sorted(BIGGEST_FIRST).toList();
    }

    /** The paid orders, in their original order. */
    public List<Order> paidOrders() {
        return orders.stream().filter(Order::paid).toList();
    }

    /** Customers with an unpaid order of at least minCents: each name once, from A to Z. */
    public List<String> customersToChase(long minCents) {
        return orders.stream()
                .filter(order -> !order.paid())
                .filter(order -> order.totalCents() >= minCents)
                .map(Order::customer)
                .distinct()
                .sorted()
                .toList();
    }
}
