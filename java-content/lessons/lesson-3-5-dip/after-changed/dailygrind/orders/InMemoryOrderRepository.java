package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Keeps orders in a list. The market stall uses it, because the stall has no network. */
public final class InMemoryOrderRepository implements OrderRepository {
    private final List<Order> orders = new ArrayList<>();

    @Override
    public void save(Order order) {
        orders.add(Objects.requireNonNull(order, "order"));
    }

    @Override
    public List<Order> findAll() {
        return List.copyOf(orders);
    }
}
