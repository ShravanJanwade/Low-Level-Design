package taskscheduler.strategy;

import java.time.Duration;
import java.util.Optional;

/** Retries after a wait that doubles each time, up to a cap, and gives up after a set number of attempts. */
public final class ExponentialBackoff implements RetryPolicy {

    public ExponentialBackoff(int maxAttempts, Duration firstDelay, Duration maxDelay) {
        throw new UnsupportedOperationException("Part 3: keep the attempt limit, the first delay and the cap");
    }

    /** firstDelay after one failure, twice that after two, and so on, never more than maxDelay. */
    @Override
    public Optional<Duration> delayBeforeRetry(int failedAttempts, Exception failure) {
        throw new UnsupportedOperationException("Part 3: double the wait after each failure, up to the cap");
    }
}
