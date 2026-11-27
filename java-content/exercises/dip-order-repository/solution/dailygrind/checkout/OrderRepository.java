package dailygrind.checkout;

import java.util.List;

/** What OrderService needs from storage, in its own words. Storage classes implement it. */
public interface OrderRepository {
    void save(Order order);

    List<Order> findByCustomer(String customer);
}
