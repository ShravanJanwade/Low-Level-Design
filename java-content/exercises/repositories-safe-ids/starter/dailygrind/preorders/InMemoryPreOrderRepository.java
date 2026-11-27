package dailygrind.preorders;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/** Keeps pre-orders in memory. The tills and the app all share one repository, on different threads. */
public final class InMemoryPreOrderRepository implements PreOrderRepository {
    private final Map<String, PreOrder> preOrders = new HashMap<>();

    @Override
    public String nextId() {
        return "P-" + (preOrders.size() + 1);
    }

    @Override
    public void save(PreOrder preOrder) {
        preOrders.put(preOrder.id(), preOrder);
    }

    @Override
    public Optional<PreOrder> findById(String id) {
        throw new UnsupportedOperationException("Look the pre-order up by its ID; return Optional.empty() when there is none");
    }

    @Override
    public List<PreOrder> findByCustomer(String customer) {
        throw new UnsupportedOperationException("Return this customer's pre-orders, earliest pickup first");
    }

    @Override
    public boolean delete(String id) {
        throw new UnsupportedOperationException("Remove the pre-order, and return whether there was one to remove");
    }

    @Override
    public int count() {
        return preOrders.size();
    }
}
