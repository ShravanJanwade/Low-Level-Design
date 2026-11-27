package dailygrind.payments;

/** What the card terminal said: exactly one of the outcomes listed after permits. */
public sealed interface PaymentResult permits Approved, Declined, Pending, NeedsVerification {
    long amountCents();

    /** What the barista should do next. Every outcome must answer. */
    String nextStep();
}
