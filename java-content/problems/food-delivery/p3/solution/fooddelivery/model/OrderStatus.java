package fooddelivery.model;

import java.util.Map;
import java.util.Set;

/** Where an order stands, from the moment it is placed to the moment it is delivered or cancelled. */
public enum OrderStatus {
    PLACED,
    ACCEPTED,
    READY,
    PICKED_UP,
    DELIVERED,
    CANCELLED;

    /** The whole lifecycle in one table: the statuses each status may move to. */
    private static final Map<OrderStatus, Set<OrderStatus>> NEXT = Map.of(
            PLACED, Set.of(ACCEPTED, CANCELLED),
            ACCEPTED, Set.of(READY, CANCELLED),
            READY, Set.of(PICKED_UP),
            PICKED_UP, Set.of(DELIVERED),
            DELIVERED, Set.of(),
            CANCELLED, Set.of());

    public boolean canMoveTo(OrderStatus next) {
        return NEXT.get(this).contains(next);
    }
}
