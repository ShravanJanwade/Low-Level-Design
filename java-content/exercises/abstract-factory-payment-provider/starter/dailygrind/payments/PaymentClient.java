package dailygrind.payments;

/** Charges an account and returns the provider's transaction id. */
public interface PaymentClient {
    String charge(String accountId, long amountCents);
}
