package dailygrind.reports;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.function.Predicate;

/** The manager's end-of-day reports, first written before Java 8. */
public final class OrderReports {
    private final List<Order> orders;

    public OrderReports(List<Order> orders) {
        this.orders = List.copyOf(orders);
    }

    /** Every order, the biggest total first. Orders with equal totals keep their original order. */
    public List<Order> biggestFirst() {
        List<Order> sorted = new ArrayList<>(orders);
        sorted.sort(new Comparator<Order>() {
            @Override
            public int compare(Order a, Order b) {
                return Long.compare(b.totalCents(), a.totalCents());
            }
        });
        return sorted;
    }

    /** The paid orders, in their original order. */
    public List<Order> paidOrders() {
        return select(new Predicate<Order>() {
            @Override
            public boolean test(Order order) {
                return order.paid();
            }
        });
    }

    /** Customers with an unpaid order of at least minCents: each name once, from A to Z. */
    public List<String> customersToChase(long minCents) {
        throw new UnsupportedOperationException(
                "Stream the orders: keep the unpaid ones of at least minCents, map them to customer"
                        + " names, then drop duplicates and sort");
    }

    private List<Order> select(Predicate<Order> rule) {
        List<Order> result = new ArrayList<>();
        for (Order order : orders) {
            if (rule.test(order)) {
                result.add(order);
            }
        }
        return result;
    }
}
