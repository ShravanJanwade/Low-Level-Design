package taskscheduler.strategy;

import java.time.Duration;
import java.time.Instant;
import java.util.Objects;
import java.util.Optional;

/** Runs on a fixed grid, firstRun plus a whole number of periods, so a late run never shifts it. */
public record FixedRateTrigger(Instant firstRun, Duration period) implements Trigger {
    public FixedRateTrigger {
        Objects.requireNonNull(firstRun, "firstRun");
        Objects.requireNonNull(period, "period");
        if (period.isZero() || period.isNegative()) {
            throw new IllegalArgumentException("A period must be positive, got " + period);
        }
    }

    /** The first grid time strictly after now: grid times that already passed are skipped, not repeated. */
    @Override
    public Optional<Instant> nextRunAfter(Instant now) {
        if (now.isBefore(firstRun)) {
            return Optional.of(firstRun);
        }
        long periodsPassed = Duration.between(firstRun, now).toNanos() / period.toNanos();
        return Optional.of(firstRun.plus(period.multipliedBy(periodsPassed + 1)));
    }
}
