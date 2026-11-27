package dailygrind.preorders;

import java.util.List;
import java.util.Optional;

/** Stores the pre-orders placed in the app and finds them again. */
public interface PreOrderRepository {
    /** A new ID on every call, never one handed out before, even after a delete. */
    String nextId();

    /** Adds the pre-order, or replaces the one with the same ID. */
    void save(PreOrder preOrder);

    Optional<PreOrder> findById(String id);

    /** This customer's pre-orders, earliest pickup first. */
    List<PreOrder> findByCustomer(String customer);

    /** Removes the pre-order; false when there was none with that ID. */
    boolean delete(String id);

    int count();
}
