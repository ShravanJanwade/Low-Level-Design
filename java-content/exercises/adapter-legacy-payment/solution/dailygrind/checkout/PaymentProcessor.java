package dailygrind.checkout;

/** What Daily Grind's checkout needs from any way of taking a card payment. */
public interface PaymentProcessor {
    /**
     * Charges a card. Returns the receipt for an approved payment, and throws
     * PaymentDeclinedException when the card is refused.
     */
    PaymentReceipt charge(String cardToken, long amountCents);
}
