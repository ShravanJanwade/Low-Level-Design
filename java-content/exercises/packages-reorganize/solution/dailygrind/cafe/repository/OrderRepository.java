package dailygrind.cafe.repository;

import dailygrind.cafe.model.Order;
import java.util.Optional;

/** Stores orders and finds them by id. */
public interface OrderRepository {
    void save(Order order);

    Optional<Order> findById(String id);
}
