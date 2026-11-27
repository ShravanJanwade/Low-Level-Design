package dailygrind.terminal;

/** What the card terminal said: exactly one of the three outcomes listed after permits. */
public sealed interface PaymentResult permits Approved, Declined, Pending {
    long amountCents();

    /** Whether the barista may start the drink. Every outcome must answer. */
    boolean canBrew();
}
