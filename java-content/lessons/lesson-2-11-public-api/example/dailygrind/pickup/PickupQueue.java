package dailygrind.pickup;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Objects;
import java.util.Optional;

/** The orders waiting at the pickup counter, in the order they will be handed over. */
public final class PickupQueue {
    private final Deque<String> preOrders = new ArrayDeque<>();
    private final Deque<String> walkIns = new ArrayDeque<>();

    /** An order placed at the till waits behind everything already in the queue. */
    public void addWalkIn(String orderNumber) {
        walkIns.addLast(Objects.requireNonNull(orderNumber, "orderNumber"));
    }

    /** An order paid ahead in the app goes before every walk-in. */
    public void addPreOrder(String orderNumber) {
        preOrders.addLast(Objects.requireNonNull(orderNumber, "orderNumber"));
    }

    /** The order to hand over next, if any. Asking changes nothing. */
    public Optional<String> nextUp() {
        String next = preOrders.isEmpty() ? walkIns.peekFirst() : preOrders.peekFirst();
        return Optional.ofNullable(next);
    }

    /** Hands over the next order. Calling it with nothing waiting is a mistake, so it throws. */
    public void handOverNext() {
        if (!preOrders.isEmpty()) {
            preOrders.removeFirst();
        } else if (!walkIns.isEmpty()) {
            walkIns.removeFirst();
        } else {
            throw new IllegalStateException("No orders waiting");
        }
    }

    public int waitingCount() {
        return preOrders.size() + walkIns.size();
    }
}
