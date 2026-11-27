package dailygrind.bookings;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Objects;

/** A booking, and the rules that are always true about it, such as how much of the deposit comes back. */
public record Booking(String id, String customer, int partySize, LocalDateTime start, long depositCents) {
    private static final Duration FULL_REFUND_NOTICE = Duration.ofHours(48);
    private static final Duration HALF_REFUND_NOTICE = Duration.ofHours(24);

    public Booking {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(start, "start");
        if (partySize < 1) {
            throw new IllegalArgumentException("A party has at least one person, got " + partySize);
        }
        if (depositCents < 0) {
            throw new IllegalArgumentException("A deposit cannot be negative, got " + depositCents);
        }
    }

    /** True once the party's start time has come. */
    public boolean hasStarted(LocalDateTime now) {
        return !now.isBefore(start);
    }

    /** 48 hours' notice gets the whole deposit back, 24 hours gets half, and less gets nothing. */
    public long refundCents(LocalDateTime cancelledAt) {
        Duration notice = Duration.between(cancelledAt, start);
        if (notice.compareTo(FULL_REFUND_NOTICE) >= 0) {
            return depositCents;
        }
        return notice.compareTo(HALF_REFUND_NOTICE) >= 0 ? depositCents / 2 : 0;
    }
}
