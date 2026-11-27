package dailygrind.loyalty;

import java.time.Instant;
import java.util.Objects;

/** One loyalty stamp: who earned it and when. */
public record Stamp(String customer, Instant earnedAt) {
    public Stamp {
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(earnedAt, "earnedAt");
    }
}
