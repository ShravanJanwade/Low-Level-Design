package dailygrind.ordering;

/** Charges a customer's card. Returns false when the card is declined. */
public interface PaymentGateway {
    boolean charge(String customer, long cents);
}
