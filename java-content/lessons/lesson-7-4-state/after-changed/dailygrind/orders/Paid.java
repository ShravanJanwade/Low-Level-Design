package dailygrind.orders;

/** A paid order in the barista's queue. It keeps the payment in case of a refund. */
public final class Paid implements OrderState {
    private final long paidCents;

    public Paid(long paidCents) {
        this.paidCents = paidCents;
    }

    @Override
    public String label() {
        return "paid, in the queue";
    }

    @Override
    public OrderState bump() {
        return new Brewing();
    }

    @Override
    public OrderState cancel() {
        return new Cancelled(paidCents);
    }
}
