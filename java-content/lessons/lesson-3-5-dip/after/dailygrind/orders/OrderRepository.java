package dailygrind.orders;

import java.util.List;

/** What the order code needs from storage, in its own words. Storage classes implement it. */
public interface OrderRepository {
    void save(Order order);

    List<Order> findAll();
}
