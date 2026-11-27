package dailygrind.orders.repository;

import dailygrind.orders.model.Order;
import java.util.Optional;

/** Stores orders and finds them by id; callers never learn how they are kept. */
public interface OrderRepository {
    void save(Order order);

    Optional<Order> findById(String id);
}
