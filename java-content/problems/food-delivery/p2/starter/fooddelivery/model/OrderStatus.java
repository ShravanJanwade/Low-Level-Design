package fooddelivery.model;

/** Where an order stands, from the moment it is placed to the moment it is delivered or cancelled. */
public enum OrderStatus {
    PLACED,
    ACCEPTED,
    READY,
    PICKED_UP,
    DELIVERED,
    CANCELLED
}
