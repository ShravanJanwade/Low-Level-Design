package taskscheduler.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("ExponentialBackoff, hidden cases")
class ExponentialBackoffHiddenTest {
    private static final Duration ONE_MINUTE = Duration.ofMinutes(1);
    private static final Exception FAILURE = new IllegalStateException("offline");

    @Test
    @DisplayName("the wait doubles after each failure and stops at the cap")
    void cappedAtMaxDelay() {
        RetryPolicy backoff = new ExponentialBackoff(10, ONE_MINUTE, Duration.ofMinutes(5));

        assertEquals(Optional.of(ONE_MINUTE), backoff.delayBeforeRetry(1, FAILURE));
        assertEquals(Optional.of(Duration.ofMinutes(2)), backoff.delayBeforeRetry(2, FAILURE));
        assertEquals(Optional.of(Duration.ofMinutes(4)), backoff.delayBeforeRetry(3, FAILURE));
        assertEquals(Optional.of(Duration.ofMinutes(5)), backoff.delayBeforeRetry(4, FAILURE));
        assertEquals(Optional.of(Duration.ofMinutes(5)), backoff.delayBeforeRetry(9, FAILURE));
    }

    @Test
    @DisplayName("it gives up once the last allowed attempt has failed")
    void givesUp() {
        RetryPolicy backoff = new ExponentialBackoff(3, ONE_MINUTE, Duration.ofHours(1));

        assertEquals(Optional.of(Duration.ofMinutes(2)), backoff.delayBeforeRetry(2, FAILURE));
        assertEquals(Optional.empty(), backoff.delayBeforeRetry(3, FAILURE));
    }

    @Test
    @DisplayName("one attempt means no retries at all")
    void oneAttempt() {
        assertEquals(Optional.empty(), new ExponentialBackoff(1, ONE_MINUTE, ONE_MINUTE).delayBeforeRetry(1, FAILURE));
    }

    @Test
    @DisplayName("the limits are checked when the policy is built")
    void limitsChecked() {
        assertThrows(IllegalArgumentException.class, () -> new ExponentialBackoff(0, ONE_MINUTE, ONE_MINUTE));
        assertThrows(IllegalArgumentException.class, () -> new ExponentialBackoff(3, Duration.ZERO, ONE_MINUTE));
        assertThrows(IllegalArgumentException.class, () -> new ExponentialBackoff(3, ONE_MINUTE, Duration.ofSeconds(30)));
        assertThrows(NullPointerException.class, () -> new ExponentialBackoff(3, null, ONE_MINUTE));
        assertThrows(NullPointerException.class, () -> new ExponentialBackoff(3, ONE_MINUTE, null));
    }

    @Test
    @DisplayName("RetryPolicy.never gives up after the first failure")
    void never() {
        assertEquals(Optional.empty(), RetryPolicy.never().delayBeforeRetry(1, FAILURE));
    }
}
