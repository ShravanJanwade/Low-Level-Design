package dailygrind.kitchen;

/** Where an order is, from the till to the pickup counter. */
public enum OrderStatus {
    PLACED,
    BREWING,
    READY,
    COLLECTED,
    CANCELLED
}
