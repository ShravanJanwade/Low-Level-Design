package dailygrind.payments;

/** Says whether an account id has the shape this provider expects. */
public interface PaymentValidator {
    boolean isValid(String accountId);
}
