package dailygrind.payments;

/** Gives money back for a transaction this provider made. */
public interface Refunder {
    String refund(String transactionId, long amountCents);
}
