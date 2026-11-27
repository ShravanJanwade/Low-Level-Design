package taskscheduler.strategy;

import java.time.Duration;
import java.util.Optional;

/** Decides whether a failed task gets another attempt, and how long it waits first. */
@FunctionalInterface
public interface RetryPolicy {
    /** The wait before the next attempt after failedAttempts failures in a row, or empty to give up. */
    Optional<Duration> delayBeforeRetry(int failedAttempts, Exception failure);

    /** A policy that never retries: the first failure is final. */
    static RetryPolicy never() {
        return (failedAttempts, failure) -> Optional.empty();
    }
}
