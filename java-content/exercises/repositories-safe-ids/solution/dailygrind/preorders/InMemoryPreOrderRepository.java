package dailygrind.preorders;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Keeps pre-orders in memory. The tills and the app all share one repository, on different threads. */
public final class InMemoryPreOrderRepository implements PreOrderRepository {
    private final Map<String, PreOrder> preOrders = new ConcurrentHashMap<>();
    private final AtomicLong lastId = new AtomicLong();

    @Override
    public String nextId() {
        return "P-" + lastId.incrementAndGet();
    }

    @Override
    public void save(PreOrder preOrder) {
        Objects.requireNonNull(preOrder, "preOrder");
        preOrders.put(preOrder.id(), preOrder);
    }

    @Override
    public Optional<PreOrder> findById(String id) {
        return Optional.ofNullable(preOrders.get(id));
    }

    @Override
    public List<PreOrder> findByCustomer(String customer) {
        return preOrders.values().stream()
                .filter(preOrder -> preOrder.customer().equals(customer))
                .sorted(Comparator.comparing(PreOrder::pickupAt))
                .toList();
    }

    @Override
    public boolean delete(String id) {
        return preOrders.remove(id) != null;
    }

    @Override
    public int count() {
        return preOrders.size();
    }
}
