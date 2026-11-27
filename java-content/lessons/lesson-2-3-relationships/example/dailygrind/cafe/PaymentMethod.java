package dailygrind.cafe;

/** Anything that can take a payment: a card today, perhaps a gift card later. */
public interface PaymentMethod {
    String charge(long cents);
}
