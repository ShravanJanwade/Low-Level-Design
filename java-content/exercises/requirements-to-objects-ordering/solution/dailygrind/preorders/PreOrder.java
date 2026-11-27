package dailygrind.preorders;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** A customer's pastry pre-order: what they ordered, when they collect it, and how far along it is. */
public final class PreOrder {
    private final String customerName;
    private final LocalTime pickupTime;
    private final List<PreOrderItem> items = new ArrayList<>();
    private PreOrderStatus status = PreOrderStatus.WAITING;

    public PreOrder(String customerName, LocalTime pickupTime) {
        this.customerName = Objects.requireNonNull(customerName, "customerName");
        this.pickupTime = Objects.requireNonNull(pickupTime, "pickupTime");
    }

    public void add(Pastry pastry, int quantity) {
        items.add(new PreOrderItem(pastry, quantity));
    }

    public long totalCents() {
        return items.stream().mapToLong(PreOrderItem::subtotalCents).sum();
    }

    public void markReady() {
        if (status != PreOrderStatus.WAITING) {
            throw new IllegalStateException("Only a waiting pre-order can be marked ready");
        }
        status = PreOrderStatus.READY;
    }

    public void markCollected() {
        if (status != PreOrderStatus.READY) {
            throw new IllegalStateException("Only a ready pre-order can be collected");
        }
        status = PreOrderStatus.COLLECTED;
    }

    public PreOrderStatus status() {
        return status;
    }

    public String customerName() {
        return customerName;
    }

    public LocalTime pickupTime() {
        return pickupTime;
    }

    public List<PreOrderItem> items() {
        return List.copyOf(items);
    }
}
