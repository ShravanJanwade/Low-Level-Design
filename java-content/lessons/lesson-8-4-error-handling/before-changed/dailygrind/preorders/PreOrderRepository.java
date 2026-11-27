package dailygrind.preorders;

import java.util.List;
import java.util.Optional;

/** Stores the pre-orders waiting to be collected. */
public interface PreOrderRepository {
    String nextId();

    void save(PreOrder preOrder);

    Optional<PreOrder> findById(String id);

    List<PreOrder> findByCustomer(String customer);

    boolean delete(String id);
}
