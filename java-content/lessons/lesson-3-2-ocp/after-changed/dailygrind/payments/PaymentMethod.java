package dailygrind.payments;

/** One way to pay at the till: the socket every kind of payment plugs into. */
public interface PaymentMethod {
    /** The name printed on receipts, such as "card". */
    String name();

    /** What the payment company keeps from this payment, in cents. */
    long feeCents(long amountCents);
}
