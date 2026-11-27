package meetingroomscheduler.model;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Objects;

/**
 * A half-open stretch of time, [start, end): it includes its start but not its end, so a meeting
 * that ends at 10:00 and one that starts at 10:00 do not overlap.
 */
public record TimeSlot(LocalDateTime start, LocalDateTime end) {
    public TimeSlot {
        Objects.requireNonNull(start, "start");
        Objects.requireNonNull(end, "end");
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("A slot must end after it starts: " + start + " to " + end);
        }
    }

    /** The slot that starts at start and lasts for length. */
    public static TimeSlot of(LocalDateTime start, Duration length) {
        Objects.requireNonNull(start, "start");
        Objects.requireNonNull(length, "length");
        return new TimeSlot(start, start.plus(length));
    }

    /** True when the two slots share at least one moment. Touching ends do not count. */
    public boolean overlaps(TimeSlot other) {
        return start.isBefore(other.end) && other.start.isBefore(end);
    }

    @Override
    public String toString() {
        String from = start.toLocalDate() + " " + start.toLocalTime();
        return end.toLocalDate().equals(start.toLocalDate())
                ? from + "-" + end.toLocalTime()
                : from + " to " + end.toLocalDate() + " " + end.toLocalTime();
    }
}
