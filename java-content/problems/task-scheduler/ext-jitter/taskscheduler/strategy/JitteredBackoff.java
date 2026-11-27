package taskscheduler.strategy;

import java.time.Duration;
import java.util.Objects;
import java.util.Optional;
import java.util.Random;

/** Wraps another retry policy and spreads its waits out at random, so failed tasks do not retry in a crowd. */
public final class JitteredBackoff implements RetryPolicy {
    private final RetryPolicy inner;
    private final Random random;

    public JitteredBackoff(RetryPolicy inner, Random random) {
        this.inner = Objects.requireNonNull(inner, "inner");
        this.random = Objects.requireNonNull(random, "random");
    }

    /** A random wait between half and all of what the wrapped policy asks for; giving up stays giving up. */
    @Override
    public Optional<Duration> delayBeforeRetry(int failedAttempts, Exception failure) {
        return inner.delayBeforeRetry(failedAttempts, failure).map(this::jitter);
    }

    private Duration jitter(Duration delay) {
        long half = delay.toMillis() / 2;
        return Duration.ofMillis(half + (long) (random.nextDouble() * (delay.toMillis() - half)));
    }
}
