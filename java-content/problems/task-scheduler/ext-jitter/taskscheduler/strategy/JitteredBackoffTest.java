package taskscheduler.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("JitteredBackoff")
class JitteredBackoffTest {
    private static final RetryPolicy BACKOFF = new ExponentialBackoff(5, Duration.ofMinutes(1), Duration.ofHours(1));
    private static final Exception FAILURE = new IllegalStateException("offline");

    @Test
    @DisplayName("every wait lands between half and all of the backoff")
    void staysInRange() {
        RetryPolicy jittered = new JitteredBackoff(BACKOFF, new Random(42));

        for (int sample = 0; sample < 100; sample++) {
            for (int failures = 1; failures <= 4; failures++) {
                Duration full = BACKOFF.delayBeforeRetry(failures, FAILURE).orElseThrow();
                Duration wait = jittered.delayBeforeRetry(failures, FAILURE).orElseThrow();
                assertTrue(wait.compareTo(full.dividedBy(2)) >= 0 && wait.compareTo(full) <= 0, wait + " vs " + full);
            }
        }
    }

    @Test
    @DisplayName("a task the wrapped policy gave up on is not retried")
    void givingUpStays() {
        assertEquals(Optional.empty(), new JitteredBackoff(BACKOFF, new Random(42)).delayBeforeRetry(5, FAILURE));
    }

    @Test
    @DisplayName("the same seed gives the same waits, so tests and demos repeat")
    void seeded() {
        assertEquals(waits(new Random(7)), waits(new Random(7)));
    }

    private static List<Duration> waits(Random random) {
        RetryPolicy jittered = new JitteredBackoff(BACKOFF, random);
        List<Duration> waits = new ArrayList<>();
        for (int failures = 1; failures <= 4; failures++) {
            waits.add(jittered.delayBeforeRetry(failures, FAILURE).orElseThrow());
        }
        return waits;
    }
}
