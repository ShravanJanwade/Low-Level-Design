package dailygrind.payments;

import java.util.Objects;

/** Takes payments and keeps the day's takings after fees. New payment methods need no edits here. */
public class Till {
    private long takingsCents;

    public void pay(long amountCents, PaymentMethod method) {
        Objects.requireNonNull(method, "method");
        takingsCents += amountCents - method.feeCents(amountCents);
    }

    public long takingsCents() {
        return takingsCents;
    }
}
