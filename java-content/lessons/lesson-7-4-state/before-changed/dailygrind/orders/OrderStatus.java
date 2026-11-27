package dailygrind.orders;

/** The stages a café order moves through. */
public enum OrderStatus {
    PLACED,
    PAID,
    BREWING,
    READY,
    COLLECTED,
    CANCELLED
}
