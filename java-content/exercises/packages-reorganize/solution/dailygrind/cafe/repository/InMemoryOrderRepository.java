package dailygrind.cafe.repository;

import dailygrind.cafe.model.Order;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Keeps orders in a map. */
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
