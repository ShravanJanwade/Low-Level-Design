package dailygrind.board;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

/** The barista screen's views of today's orders. Each view is its own copy of the same loop. */
public class OrderBoard {
    private final List<Order> orders;

    public OrderBoard(List<Order> orders) {
        this.orders = new ArrayList<>(orders);
    }

    public List<Order> unpaid() {
        List<Order> result = new ArrayList<>();
        for (Order order : orders) {
            if (!order.paid()) {
                result.add(order);
            }
        }
        return result;
    }

    public List<Order> largeOrders() {
        List<Order> result = new ArrayList<>();
        for (Order order : orders) {
            if (order.totalCents() >= 2_000) {
                result.add(order);
            }
        }
        return result;
    }

    public List<Order> biggestFirst() {
        List<Order> sorted = new ArrayList<>(orders);
        Collections.sort(sorted, new Comparator<Order>() {
            @Override
            public int compare(Order a, Order b) {
                return Long.compare(b.totalCents(), a.totalCents());
            }
        });
        return sorted;
    }
}
