package dailygrind.payments;

/** The ways a customer can pay. Every class that switches on it must know every constant. */
public enum PaymentType {
    CASH,
    CARD,
    MOBILE_WALLET
}
