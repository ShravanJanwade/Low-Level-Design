package taskscheduler.strategy;

import java.time.Duration;
import java.util.Objects;
import java.util.Optional;

/** Retries after a wait that doubles each time, up to a cap, and gives up after a set number of attempts. */
public final class ExponentialBackoff implements RetryPolicy {
    private final int maxAttempts;
    private final Duration firstDelay;
    private final Duration maxDelay;

    public ExponentialBackoff(int maxAttempts, Duration firstDelay, Duration maxDelay) {
        if (maxAttempts < 1) {
            throw new IllegalArgumentException("A task gets at least one attempt, got " + maxAttempts);
        }
        Objects.requireNonNull(firstDelay, "firstDelay");
        Objects.requireNonNull(maxDelay, "maxDelay");
        if (firstDelay.isZero() || firstDelay.isNegative()) {
            throw new IllegalArgumentException("The first delay must be positive, got " + firstDelay);
        }
        if (maxDelay.compareTo(firstDelay) < 0) {
            throw new IllegalArgumentException("The cap " + maxDelay + " is below the first delay " + firstDelay);
        }
        this.maxAttempts = maxAttempts;
        this.firstDelay = firstDelay;
        this.maxDelay = maxDelay;
    }

    /** firstDelay after one failure, twice that after two, and so on, never more than maxDelay. */
    @Override
    public Optional<Duration> delayBeforeRetry(int failedAttempts, Exception failure) {
        if (failedAttempts < 1) {
            throw new IllegalArgumentException("Ask after a failure, got " + failedAttempts + " failures");
        }
        if (failedAttempts >= maxAttempts) {
            return Optional.empty();
        }
        Duration delay = firstDelay;
        for (int failures = 1; failures < failedAttempts && delay.compareTo(maxDelay) < 0; failures++) {
            delay = delay.multipliedBy(2);
        }
        return Optional.of(delay.compareTo(maxDelay) > 0 ? maxDelay : delay);
    }
}
