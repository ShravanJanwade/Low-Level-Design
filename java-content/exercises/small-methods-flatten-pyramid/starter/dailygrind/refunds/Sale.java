package dailygrind.refunds;

import java.time.Instant;
import java.util.Objects;

/** One sale the till recorded: its receipt, its total, when it happened, and whether it was refunded. */
public class Sale {
    private final String receipt;
    private final long totalCents;
    private final Instant soldAt;
    private boolean refunded;

    public Sale(String receipt, long totalCents, Instant soldAt) {
        this.receipt = Objects.requireNonNull(receipt, "receipt");
        this.totalCents = totalCents;
        this.soldAt = Objects.requireNonNull(soldAt, "soldAt");
    }

    public String receipt() {
        return receipt;
    }

    public long totalCents() {
        return totalCents;
    }

    public Instant soldAt() {
        return soldAt;
    }

    public boolean isRefunded() {
        return refunded;
    }

    public void markRefunded() {
        refunded = true;
    }
}
