package fooddelivery.service;

import fooddelivery.exception.NoPartnerAvailableException;
import fooddelivery.model.Order;
import fooddelivery.model.OrderStatus;
import java.util.Deque;
import java.util.Objects;
import java.util.concurrent.ConcurrentLinkedDeque;

/**
 * A listener that assigns a partner as soon as a restaurant accepts an order, and hands a freed
 * partner to the order that has waited longest. It calls back into the service, which is safe only
 * because the service calls its listeners after releasing its lock.
 */
public final class AutoDispatch implements OrderListener {
    private final FoodDeliveryService app;
    private final Deque<String> waiting = new ConcurrentLinkedDeque<>();

    public AutoDispatch(FoodDeliveryService app) {
        this.app = Objects.requireNonNull(app, "app");
    }

    @Override
    public void orderChanged(Order order) {
        if (order.status() == OrderStatus.ACCEPTED && order.partner().isEmpty()) {
            if (!tryAssign(order.id())) {
                waiting.addLast(order.id());
            }
        } else if (order.status() == OrderStatus.DELIVERED || order.status() == OrderStatus.CANCELLED) {
            assignOldestWaiting();
        }
    }

    /** A partner may just have become free: offer them to the order that has waited longest. */
    private void assignOldestWaiting() {
        String orderId;
        while ((orderId = waiting.pollFirst()) != null) {
            try {
                if (!tryAssign(orderId)) {
                    waiting.addFirst(orderId);
                }
                return;
            } catch (IllegalStateException gone) {
                // Cancelled, or given a partner some other way, while it waited: try the next one.
            }
        }
    }

    /** True when the order got a partner, false when nobody is free. */
    private boolean tryAssign(String orderId) {
        try {
            app.assignPartner(orderId);
            return true;
        } catch (NoPartnerAvailableException nobodyFree) {
            return false;
        }
    }
}
