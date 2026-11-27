package dailygrind.ordering;

/** Cash handed over at the counter; declined when it doesn't cover the total. */
public final class CashPayment implements PaymentMethod {
    private final long handedOverCents;

    public CashPayment(long handedOverCents) {
        this.handedOverCents = handedOverCents;
    }

    @Override
    public boolean charge(long cents) {
        return handedOverCents >= cents;
    }
}
