package eventbus.events;

/** Something that happened to an order. A subscriber to OrderEvent hears about every kind. */
public sealed interface OrderEvent permits OrderPlaced, PaymentFailed {
    String orderId();
}
