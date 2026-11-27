package dailygrind.orders.repository;

import dailygrind.orders.model.Order;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Keeps orders in a map: enough for an interview, and replaceable by a database later. */
public final class InMemoryOrderRepository implements OrderRepository {
    private final Map<String, Order> orders = new HashMap<>();

    @Override
    public void save(Order order) {
        orders.put(order.id(), order);
    }

    @Override
    public Optional<Order> findById(String id) {
        return Optional.ofNullable(orders.get(id));
    }
}
