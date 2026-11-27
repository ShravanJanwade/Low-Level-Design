package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;

/** Every order the café has taken. It answers which orders belong to a customer. */
public final class OrderBook {
    private final List<Order> orders = new ArrayList<>();

    public Order place(String drink, Customer customer) {
        Order order = new Order(drink, customer);
        orders.add(order);
        return order;
    }

    public List<Order> ordersOf(Customer customer) {
        List<Order> found = new ArrayList<>();
        for (Order order : orders) {
            if (order.customer().equals(customer)) {
                found.add(order);
            }
        }
        return found;
    }
}
