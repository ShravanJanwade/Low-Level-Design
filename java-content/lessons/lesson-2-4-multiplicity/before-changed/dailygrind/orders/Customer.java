package dailygrind.orders;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** A customer, who keeps a list of every order they have placed. */
public final class Customer {
    private final String name;
    private final List<Order> orders = new ArrayList<>();

    public Customer(String name) {
        this.name = name;
    }

    public String name() {
        return name;
    }

    public void addOrder(Order order) {
        orders.add(order);
    }

    public void removeOrder(Order order) {
        orders.remove(order);
    }

    public List<Order> orders() {
        return Collections.unmodifiableList(orders);
    }
}
