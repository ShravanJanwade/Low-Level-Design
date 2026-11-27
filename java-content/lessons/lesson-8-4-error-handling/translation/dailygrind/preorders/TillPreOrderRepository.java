package dailygrind.preorders;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/** Sends pre-orders to the till, and turns its network failures into one the rest of the app understands. */
public final class TillPreOrderRepository implements PreOrderRepository {
    private final TillConnection till;
    private final Map<String, PreOrder> sent = new ConcurrentHashMap<>();
    private final AtomicLong lastId = new AtomicLong();

    public TillPreOrderRepository(TillConnection till) {
        this.till = Objects.requireNonNull(till, "till");
    }

    @Override
    public void save(PreOrder preOrder) {
        try {
            till.send(preOrder.id() + ";" + preOrder.customer() + ";" + preOrder.drink() + ";" + preOrder.pickupAt());
        } catch (IOException e) {
            throw new OrderSystemDownException("Pre-orders are unavailable right now; please order at the counter", e);
        }
        sent.put(preOrder.id(), preOrder);
    }

    @Override
    public String nextId() {
        return "P-" + lastId.incrementAndGet();
    }

    @Override
    public Optional<PreOrder> findById(String id) {
        return Optional.ofNullable(sent.get(id));
    }

    @Override
    public List<PreOrder> findByCustomer(String customer) {
        return sent.values().stream().filter(preOrder -> preOrder.customer().equals(customer)).toList();
    }

    @Override
    public boolean delete(String id) {
        return sent.remove(id) != null;
    }
}
