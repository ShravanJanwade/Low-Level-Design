package dailygrind.orders;

/** A cancelled order and the amount refunded. It accepts no more requests. */
public final class Cancelled implements OrderState {
    private final long refundCents;

    public Cancelled(long refundCents) {
        this.refundCents = refundCents;
    }

    @Override
    public String label() {
        return "cancelled, " + refundCents + " cents refunded";
    }
}
